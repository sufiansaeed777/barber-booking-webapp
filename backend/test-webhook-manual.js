import 'dotenv/config';
import fetch from 'node-fetch';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function testWebhookManually() {
  console.log('🧪 Manual webhook test for email notifications\n');
  
  // Create a test payload similar to what Stripe sends
  const testSession = {
    id: 'cs_test_manual_' + Date.now(),
    payment_status: 'paid',
    metadata: {
      customerName: 'Test Customer',
      customerEmail: 'test@example.com',
      customerPhone: '07123456789',
      serviceName: 'Test Haircut Service',
      totalAmount: '25.00',
      appointmentDate: new Date().toISOString().split('T')[0],
      appointmentTime: '14:00',
      fadeStyle: 'mid-fade',
      depositAmount: '10',
      remainingBalance: '15'
    },
    customer_email: 'test@example.com'
  };
  
  const event = {
    id: 'evt_test_manual_' + Date.now(),
    type: 'checkout.session.completed',
    data: {
      object: testSession
    }
  };
  
  // Create webhook signature
  const timestamp = Math.floor(Date.now() / 1000);
  const payload = JSON.stringify(event);
  
  try {
    // Option 1: Direct HTTP request to webhook endpoint
    console.log('📤 Sending test webhook to local server...');
    
    const response = await fetch('http://localhost:5002/api/stripe/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': `t=${timestamp},v1=test_signature` // This will fail signature validation
      },
      body: payload
    });
    
    console.log('Response status:', response.status);
    const responseText = await response.text();
    console.log('Response:', responseText);
    
  } catch (error) {
    console.error('❌ Failed to send webhook:', error.message);
  }
  
  // Option 2: Direct email test
  console.log('\n📧 Testing email directly...');
  
  try {
    const { sendPaymentNotification } = await import('./utils/email.js');
    
    const emailDetails = {
      customerName: 'Test Customer (Manual)',
      customerEmail: 'test@example.com',
      customerPhone: '07123456789',
      serviceName: 'Adult Haircut',
      servicePrice: 25.00,
      appointmentDate: '2025-07-26',
      appointmentTime: '14:00',
      paymentMethod: 'Test Payment',
      fadeStyle: 'mid-fade',
      addOns: []
    };
    
    console.log('Sending test email to:', process.env.BUSINESS_EMAIL);
    await sendPaymentNotification(emailDetails);
    console.log('✅ Test email sent successfully!');
    
  } catch (error) {
    console.error('❌ Email test failed:', error);
  }
}

testWebhookManually();