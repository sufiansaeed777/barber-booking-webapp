import express from 'express';
import Stripe from 'stripe';
import Appointment from '../models/Appointment.js';
import Service from '../models/Service.js';
import { sendPaymentNotification, sendInquiryNotification } from '../utils/email.js';

const router = express.Router();

// Initialize Stripe with test key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

// Create Stripe Payment Intent
router.post('/payments/create-intent', async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    // Get appointment details - handle mock appointments
    let appointment;
    
    // Check if it's a valid MongoDB ObjectId
    if (appointmentId && appointmentId.match(/^[0-9a-fA-F]{24}$/)) {
      try {
        appointment = await Appointment.findById(appointmentId).populate('serviceId');
      } catch (e) {
        console.log('Could not find appointment in DB, using mock data');
      }
    }
    
    if (!appointment) {
      // For testing with mock data, create a dummy appointment
      appointment = {
        _id: appointmentId,
        customerName: 'Test Customer',
        serviceId: {
          name: 'Test Service',
          price: 27
        }
      };
    }
    
    // Fixed deposit amount: £10 (1000 cents)
    const amount = 1000; // £10.00 deposit
    
    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'gbp',
      metadata: {
        appointmentId: appointment._id.toString(),
        customerName: appointment.customerName,
        serviceName: appointment.serviceId.name,
        depositAmount: '10.00',
        totalAmount: appointment.serviceId.price.toString(),
        remainingBalance: (appointment.serviceId.price - 10).toString(),
        fadeStyle: appointment.fadeStyle || 'none'
      }
    });
    
    // Update appointment with payment intent ID only if it's a real MongoDB document
    if (appointment.save) {
      appointment.paymentIntentId = paymentIntent.id;
      await appointment.save();
    }
    
    res.json({
      clientSecret: paymentIntent.client_secret,
      amount: appointment.serviceId.price
    });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Handle Stripe webhook
router.post('/payments/stripe-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      
      // Update appointment status
      const appointment = await Appointment.findOne({ 
        paymentIntentId: paymentIntent.id 
      }).populate('serviceId');
      
      if (appointment) {
        appointment.paymentStatus = 'completed';
        appointment.paymentMethod = 'stripe';
        await appointment.save();
        
        // Send email notification
        try {
          console.log('🚀 Webhook: Sending payment notification email...');
          console.log('📋 Appointment details:', {
            id: appointment._id,
            customerName: appointment.customerName,
            date: appointment.date,
            time: appointment.startTime
          });
          
          await sendPaymentNotification({
            customerName: appointment.customerName,
            customerEmail: appointment.email || appointment.customerEmail,
            customerPhone: appointment.customerPhone,
            serviceName: appointment.serviceId.name,
            servicePrice: appointment.serviceId.price,
            appointmentDate: appointment.date,
            appointmentTime: appointment.startTime,
            paymentMethod: 'Stripe (Card Payment)',
            fadeStyle: appointment.fadeStyle
          });
          
          console.log('✅ Webhook: Email sent successfully');
        } catch (emailError) {
          console.error('❌ Webhook: Failed to send email:', emailError);
          // Don't fail the webhook, just log the error
        }
      }
      break;
      
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      const failedAppointment = await Appointment.findOne({ 
        paymentIntentId: failedPayment.id 
      });
      
      if (failedAppointment) {
        failedAppointment.paymentStatus = 'failed';
        await failedAppointment.save();
      }
      break;
      
    default:
      console.log(`Unhandled event type ${event.type}`);
  }
  
  res.json({ received: true });
});


// Send inquiry email
router.post('/contact/inquiry', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }
    
    await sendInquiryNotification({
      customerName: name,
      customerEmail: email,
      customerPhone: phone || 'Not provided',
      message
    });
    
    res.json({ message: 'Inquiry sent successfully' });
  } catch (error) {
    console.error('Contact error:', error);
    res.status(500).json({ message: 'Failed to send inquiry' });
  }
});

export default router;