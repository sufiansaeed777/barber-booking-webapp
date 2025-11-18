import 'dotenv/config';
import { testNotificationChannels } from './utils/notification-manager.js';
import { getTelegramSetupInstructions } from './utils/telegram-notify.js';

console.log('🧪 NOTIFICATION SYSTEM TEST\n');
console.log('This will test all notification channels to ensure you receive booking alerts.\n');

// Check current configuration
console.log('📋 Current Configuration:');
console.log('- Email Host:', process.env.EMAIL_HOST || '❌ Not configured');
console.log('- Email User:', process.env.EMAIL_USER || '❌ Not configured');
console.log('- Business Email:', process.env.BUSINESS_EMAIL || '❌ Not configured');
console.log('- Business Phone:', process.env.BUSINESS_PHONE || '❌ Not configured');
console.log('- Twilio Account:', process.env.TWILIO_ACCOUNT_SID ? '✅ Configured' : '❌ Not configured');
console.log('- Telegram Bot:', process.env.TELEGRAM_BOT_TOKEN ? '✅ Configured' : '❌ Not configured');
console.log('\n');

// Run the test
console.log('🚀 Running notification test...\n');
const results = await testNotificationChannels();

console.log('\n' + '='.repeat(60));
console.log('📊 RECOMMENDATIONS:\n');

if (!results.businessEmail) {
  console.log('❌ EMAIL NOT WORKING - This is CRITICAL!');
  console.log('   Fix: Check EMAIL_USER, EMAIL_PASS, and EMAIL_HOST in .env file');
  console.log('   Common issue: App-specific password needed for Gmail\n');
}

if (!results.telegram) {
  console.log('⚠️  TELEGRAM NOT CONFIGURED - Recommended backup channel');
  console.log(getTelegramSetupInstructions());
}

if (!results.businessSMS) {
  console.log('⚠️  SMS NOT CONFIGURED - Would provide instant notifications');
  console.log('   To enable: Add Twilio credentials to .env file');
  console.log('   - TWILIO_ACCOUNT_SID=your_account_sid');
  console.log('   - TWILIO_AUTH_TOKEN=your_auth_token');
  console.log('   - TWILIO_PHONE_NUMBER=your_twilio_number\n');
}

if (results.anySuccessful) {
  console.log('✅ At least one notification channel is working!');
  console.log('   You will receive booking notifications, but consider enabling more channels for redundancy.');
} else {
  console.log('🚨 CRITICAL: NO NOTIFICATION CHANNELS ARE WORKING!');
  console.log('   You will NOT receive any booking notifications!');
  console.log('   Fix the email configuration immediately or you will miss bookings!');
}

console.log('\n' + '='.repeat(60));
console.log('\n✅ Test complete');
process.exit(0);