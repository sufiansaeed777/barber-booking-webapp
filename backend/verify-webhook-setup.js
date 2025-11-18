import dotenv from 'dotenv';

dotenv.config();

console.log('🔍 Webhook Configuration Check\n');

console.log('1️⃣  Your webhook endpoint should be:');
console.log('   Production: https://uzziclips.vip/api/stripe/webhook');
console.log('   Local testing: Use ngrok or similar to expose your local server\n');

console.log('2️⃣  In Stripe Dashboard (https://dashboard.stripe.com/webhooks):');
console.log('   - Add endpoint URL: https://uzziclips.vip/api/stripe/webhook');
console.log('   - Select events: checkout.session.completed');
console.log('   - Copy the signing secret and ensure it matches:');
console.log('   - Current secret in .env:', process.env.STRIPE_WEBHOOK_SECRET ? '✅ Configured' : '❌ Missing');
console.log('   - Secret starts with:', process.env.STRIPE_WEBHOOK_SECRET?.substring(0, 15) + '...\n');

console.log('3️⃣  Server Configuration:');
console.log('   - Make sure your backend is running on the production server');
console.log('   - Nginx should proxy /api/* requests to your Node.js backend');
console.log('   - Backend should be running on port:', process.env.PORT || 5002);
console.log('\n');

console.log('4️⃣  Email Configuration Status:');
console.log('   - SMTP Host:', process.env.EMAIL_HOST || '❌ Missing');
console.log('   - SMTP Port:', process.env.EMAIL_PORT || '❌ Missing');
console.log('   - Email User:', process.env.EMAIL_USER || '❌ Missing');
console.log('   - Email Pass:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Missing');
console.log('   - From Email:', process.env.EMAIL_FROM || '❌ Missing');
console.log('   - Business Email:', process.env.BUSINESS_EMAIL || '❌ Missing');
console.log('\n');

console.log('5️⃣  Common Issues:');
console.log('   - Webhook not receiving events: Check Stripe webhook logs');
console.log('   - Signature verification failing: Ensure webhook secret matches');
console.log('   - Emails not sending: Check SMTP credentials and firewall');
console.log('   - 500 errors: Check backend logs for detailed error messages');
console.log('\n');

console.log('💡 To test without charging real money:');
console.log('   1. Use Stripe CLI: stripe listen --forward-to localhost:5002/api/stripe/webhook');
console.log('   2. Or use test keys (start with sk_test_) instead of live keys');