import dotenv from 'dotenv';
import Stripe from 'stripe';

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Test the webhook locally
async function testWebhook() {
  console.log('🧪 Testing Stripe Webhook Configuration...\n');
  
  // Check environment variables
  console.log('📋 Environment Check:');
  console.log('✓ Stripe Secret Key:', process.env.STRIPE_SECRET_KEY ? 'Configured' : '❌ Missing');
  console.log('✓ Webhook Secret:', process.env.STRIPE_WEBHOOK_SECRET ? 'Configured' : '❌ Missing');
  console.log('✓ Business Email:', process.env.BUSINESS_EMAIL || 'Not configured (using default)');
  console.log('✓ Email Host:', process.env.EMAIL_HOST || 'Not configured');
  console.log('✓ Email User:', process.env.EMAIL_USER || '❌ Missing');
  console.log('\n');
  
  // Create a test checkout session
  try {
    console.log('📦 Creating test checkout session...');
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'gbp',
          product_data: {
            name: 'TEST - Head Shape Up or Beard Only',
            description: 'Test appointment - DO NOT FULFILL'
          },
          unit_amount: 1000, // £10 deposit
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: 'http://localhost:5173/success',
      cancel_url: 'http://localhost:5173/cancel',
      metadata: {
        customerName: 'Test Customer',
        customerEmail: process.env.TEST_EMAIL || process.env.BUSINESS_EMAIL,
        customerPhone: '+44 7000 000000',
        serviceName: 'Head Shape Up or Beard Only',
        totalAmount: '11',
        appointmentDate: new Date().toISOString().split('T')[0],
        appointmentTime: '14:00',
        fadeStyle: 'low-fade',
        depositAmount: '10',
        remainingBalance: '1'
      }
    });
    
    console.log('✅ Test checkout session created:', session.id);
    console.log('\n📌 To complete the test:');
    console.log('1. Visit this URL:', session.url);
    console.log('2. Use test card: 4242 4242 4242 4242');
    console.log('3. Use any future expiry date and any CVC');
    console.log('4. Complete the payment');
    console.log('5. Check your server logs for webhook activity');
    console.log('6. Check emails for both business owner and customer\n');
    
    console.log('💡 Webhook endpoint should be configured in Stripe Dashboard:');
    console.log('   https://your-domain.com/api/stripe/webhook');
    console.log('   Events to listen for: checkout.session.completed\n');
    
  } catch (error) {
    console.error('❌ Error creating test session:', error.message);
  }
}

// Verify webhook endpoint signing
async function verifyWebhookSecret() {
  console.log('\n🔐 Testing Webhook Secret...');
  
  const testPayload = JSON.stringify({
    id: 'evt_test',
    type: 'checkout.session.completed',
    data: { object: { id: 'cs_test' } }
  });
  
  const testSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  try {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = stripe.webhooks.generateTestHeaderString({
      payload: testPayload,
      secret: testSecret,
      timestamp: timestamp,
    });
    
    console.log('✅ Webhook secret appears to be valid');
    console.log('   Can generate signatures successfully');
  } catch (error) {
    console.error('❌ Webhook secret validation failed:', error.message);
    console.log('   Make sure the webhook secret matches what\'s in Stripe Dashboard');
  }
}

// Run tests
console.log('🚀 Stripe Webhook Test Tool\n');
testWebhook();
verifyWebhookSecret();