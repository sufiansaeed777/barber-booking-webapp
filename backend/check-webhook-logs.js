import 'dotenv/config';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function checkWebhookEvents() {
  console.log('🔍 Checking recent webhook events...\n');
  
  try {
    // List recent events
    const events = await stripe.events.list({
      limit: 10,
      types: ['checkout.session.completed', 'payment_intent.succeeded']
    });
    
    console.log(`Found ${events.data.length} recent payment events:\n`);
    
    for (const event of events.data) {
      console.log(`📅 ${new Date(event.created * 1000).toLocaleString('en-GB')}`);
      console.log(`   Type: ${event.type}`);
      console.log(`   ID: ${event.id}`);
      
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        console.log(`   Customer: ${session.metadata?.customerName || 'Unknown'}`);
        console.log(`   Phone: ${session.metadata?.customerPhone || 'Unknown'}`);
        console.log(`   Service: ${session.metadata?.serviceName || 'Unknown'}`);
        console.log(`   Date: ${session.metadata?.appointmentDate || 'Unknown'}`);
        console.log(`   Time: ${session.metadata?.appointmentTime || 'Unknown'}`);
        console.log(`   Payment Status: ${session.payment_status}`);
      }
      
      // Check webhook endpoint events
      const webhookEndpoints = await stripe.webhookEndpoints.list({ limit: 5 });
      
      if (webhookEndpoints.data.length > 0) {
        console.log('\n   Webhook endpoints:');
        for (const endpoint of webhookEndpoints.data) {
          console.log(`   - ${endpoint.url} (${endpoint.status})`);
          
          // Check if this event was sent to the endpoint
          try {
            const attempts = await stripe.events.listAttempts(event.id, {
              endpoint_id: endpoint.id,
              limit: 1
            });
            
            if (attempts.data.length > 0) {
              const attempt = attempts.data[0];
              console.log(`     Last attempt: ${new Date(attempt.timestamp * 1000).toLocaleString('en-GB')}`);
              console.log(`     Response code: ${attempt.response_code}`);
              console.log(`     Status: ${attempt.response_status}`);
            }
          } catch (attemptError) {
            console.log(`     No attempts found for this endpoint`);
          }
        }
      }
      
      console.log('\n---\n');
    }
    
    // Check webhook endpoints configuration
    console.log('📡 Webhook Endpoints Configuration:');
    const endpoints = await stripe.webhookEndpoints.list();
    
    if (endpoints.data.length === 0) {
      console.log('❌ No webhook endpoints configured in Stripe!');
      console.log('\n⚠️  IMPORTANT: You need to add your webhook endpoint in Stripe Dashboard:');
      console.log('   1. Go to https://dashboard.stripe.com/webhooks');
      console.log('   2. Click "Add endpoint"');
      console.log('   3. Enter URL: https://uzziclips.vip/api/stripe/webhook');
      console.log('   4. Select event: checkout.session.completed');
      console.log('   5. Copy the signing secret to your .env file');
    } else {
      for (const endpoint of endpoints.data) {
        console.log(`\n✅ Endpoint: ${endpoint.url}`);
        console.log(`   Status: ${endpoint.status}`);
        console.log(`   Events: ${endpoint.enabled_events.join(', ')}`);
        console.log(`   Created: ${new Date(endpoint.created * 1000).toLocaleString('en-GB')}`);
      }
    }
    
  } catch (error) {
    console.error('Error checking webhook events:', error.message);
  }
}

checkWebhookEvents();