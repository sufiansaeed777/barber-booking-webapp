import express from 'express';
import Stripe from 'stripe';
import Appointment from '../models/Appointment.js';
import Service from '../models/Service.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

// Create Stripe Checkout Session
router.post('/payments/create-checkout-session', async (req, res) => {
  try {
    const { appointmentId } = req.body;
    console.log('Creating checkout session for appointment:', appointmentId);
    
    // Get appointment details
    let appointment;
    let serviceName = 'Service';
    let servicePrice = 27;
    let totalPrice = 27;
    
    // Check if it's a valid MongoDB ObjectId
    if (appointmentId && appointmentId.match(/^[0-9a-fA-F]{24}$/)) {
      try {
        appointment = await Appointment.findById(appointmentId).populate('serviceId').populate('addOns');
        
        // Handle case where serviceId might not be properly populated
        if (appointment && appointment.serviceId) {
          if (typeof appointment.serviceId === 'object' && appointment.serviceId.name) {
            serviceName = appointment.serviceId.name;
            servicePrice = appointment.serviceId.price;
            totalPrice = servicePrice;
          } else {
            // serviceId is just an ID, we need to populate it
            const service = await Service.findById(appointment.serviceId);
            if (service) {
              serviceName = service.name;
              servicePrice = service.price;
              totalPrice = servicePrice;
            }
          }
          
          // Calculate total with add-ons
          if (appointment.addOns && appointment.addOns.length > 0) {
            const addOnsTotal = appointment.addOns.reduce((total, addOn) => {
              return total + (addOn.price || 0);
            }, 0);
            totalPrice = servicePrice + addOnsTotal;
          }
        }
      } catch (e) {
        console.log('Error finding appointment in DB:', e.message);
      }
    }
    
    if (!appointment) {
      console.error('ERROR: Appointment not found in database for ID:', appointmentId);
      return res.status(404).json({ 
        message: 'Appointment not found. Please create a new booking.' 
      });
    }
    
    // Create Checkout Session for £10 deposit
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'], // This automatically includes Google Pay & Apple Pay
      line_items: [
        {
          price_data: {
            currency: 'gbp',
            product_data: {
              name: `${serviceName} - Deposit`,
              description: `£10 deposit for ${serviceName}${appointment.addOns && appointment.addOns.length > 0 ? ' + Add-ons' : ''}. Balance of £${(totalPrice - 10).toFixed(2)} due at shop.`,
            },
            unit_amount: 1000, // £10.00 in pence
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/?payment=cancelled`,
      customer_email: appointment.email || appointment.customerEmail,
      metadata: {
        appointmentId: appointment._id.toString(),
        customerName: appointment.customerName,
        customerPhone: appointment.customerPhone || 'Not provided',
        customerEmail: appointment.email || appointment.customerEmail || 'Not provided',
        serviceName: serviceName,
        totalAmount: totalPrice.toString(),
        depositAmount: '10.00',
        remainingBalance: (totalPrice - 10).toString(),
        fadeStyle: appointment.fadeStyle || 'none',
        appointmentDate: appointment.date || 'To be confirmed',
        appointmentTime: appointment.startTime || 'To be confirmed'
      }
    });
    
    // Update appointment with session ID if it's a real MongoDB document
    if (appointment.save) {
      appointment.paymentIntentId = session.id;
      await appointment.save();
    }
    
    console.log('Checkout session created:', session.id);
    console.log('Checkout URL:', session.url);
    
    res.json({
      sessionId: session.id,
      url: session.url
    });
  } catch (error) {
    console.error('Stripe Checkout error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Handle successful payment (webhook or direct check)
router.get('/payments/verify-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    console.log('Verifying payment for session:', sessionId);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    console.log('Session payment status:', session.payment_status);
    
    if (session.payment_status === 'paid') {
      // Update appointment status if needed
      const appointmentId = session.metadata.appointmentId;
      if (appointmentId && appointmentId.match(/^[0-9a-fA-F]{24}$/)) {
        try {
          const appointment = await Appointment.findById(appointmentId);
          if (appointment) {
            appointment.paymentStatus = 'completed';
            appointment.paymentMethod = 'stripe';
            await appointment.save();
          }
        } catch (e) {
          console.log('Could not update appointment');
        }
      }
      
      // Email notifications are now handled by the Stripe webhook
      // This prevents duplicate emails being sent
      console.log('💳 Payment verified successfully');
      console.log('📧 Email notifications will be sent via Stripe webhook');
      
      res.json({
        success: true,
        customerName: session.metadata.customerName,
        serviceName: session.metadata.serviceName,
        depositAmount: session.metadata.depositAmount
      });
    } else {
      res.json({ success: false });
    }
  } catch (error) {
    console.error('Session verification error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;