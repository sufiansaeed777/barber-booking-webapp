import express from 'express';
import Stripe from 'stripe';
import Appointment from '../models/Appointment.js';
import { sendAllNotifications } from '../utils/notification-manager.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

// Stripe webhook endpoint - handles all Stripe events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  if (!webhookSecret) {
    console.error('⚠️ STRIPE_WEBHOOK_SECRET not configured');
    return res.status(500).send('Webhook Error: Secret not configured');
  }
  
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('❌ Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  console.log('📥 Webhook received:', event.type);
  
  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      console.log('💳 Checkout session completed:', session.id);
      console.log('Session metadata:', session.metadata);
      
      // Only process if payment is successful
      if (session.payment_status === 'paid') {
        try {
          // Extract appointment details from metadata
          const appointmentDetails = {
            customerName: session.metadata.customerName,
            customerEmail: session.metadata.customerEmail || session.customer_email,
            customerPhone: session.metadata.customerPhone,
            serviceName: session.metadata.serviceName,
            servicePrice: parseFloat(session.metadata.totalAmount),
            appointmentDate: session.metadata.appointmentDate,
            appointmentTime: session.metadata.appointmentTime,
            paymentMethod: 'Stripe (Card Payment)',
            fadeStyle: session.metadata.fadeStyle,
            depositPaid: parseFloat(session.metadata.depositAmount || '10'),
            remainingBalance: parseFloat(session.metadata.remainingBalance)
          };
          
          console.log('📋 Processing appointment details:', appointmentDetails);
          
          // Update appointment in database if we have the ID
          if (session.metadata.appointmentId && session.metadata.appointmentId.match(/^[0-9a-fA-F]{24}$/)) {
            try {
              const appointment = await Appointment.findById(session.metadata.appointmentId).populate('serviceId').populate('addOns');
              if (appointment) {
                appointment.paymentStatus = 'completed';
                appointment.paymentMethod = 'stripe';
                appointment.stripeSessionId = session.id;
                await appointment.save();
                
                // Get full details from appointment
                let totalPrice = appointment.serviceId.price;
                if (appointment.addOns && appointment.addOns.length > 0) {
                  const addOnsTotal = appointment.addOns.reduce((total, addOn) => total + addOn.price, 0);
                  totalPrice += addOnsTotal;
                }
                
                appointmentDetails.servicePrice = totalPrice;
                appointmentDetails.addOns = appointment.addOns;
                
                console.log('✅ Appointment updated in database');
              }
            } catch (dbError) {
              console.error('⚠️ Database update failed:', dbError);
              // Continue with email sending even if DB update fails
            }
          }
          
          // Send notifications through ALL available channels
          const notificationResults = await sendAllNotifications(appointmentDetails, session.id);
          
          console.log('✅ All notifications processed for session:', session.id);
          
        } catch (error) {
          console.error('❌ Error processing webhook:', error);
          // Still return 200 to acknowledge receipt
        }
      }
      break;
      
    case 'payment_intent.succeeded':
      // This is for direct payment intents (not checkout sessions)
      const paymentIntent = event.data.object;
      console.log('💳 Payment intent succeeded:', paymentIntent.id);
      // Handle if needed
      break;
      
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('❌ Payment failed:', failedPayment.id);
      // Handle failed payments if needed
      break;
      
    default:
      console.log(`ℹ️ Unhandled event type: ${event.type}`);
  }
  
  // Always acknowledge receipt of the webhook
  res.json({ received: true });
});

export default router;