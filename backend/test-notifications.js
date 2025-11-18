import 'dotenv/config';
import { sendPaymentNotification, sendAppointmentConfirmation } from './utils/email.js';
import { sendSMSConfirmation, sendBusinessSMS } from './utils/sms.js';

// Test appointment details
const testDetails = {
  customerName: 'Test Customer',
  customerEmail: 'test@example.com',
  customerPhone: '+447123456789', // Replace with real phone for testing
  serviceName: 'Haircut & Beard',
  servicePrice: 27,
  appointmentDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
  appointmentTime: '14:30',
  paymentMethod: 'Stripe (Card Payment)',
  fadeStyle: 'mid-fade',
  addOns: [
    { name: 'Hot Towel', price: 5 }
  ]
};

console.log('🧪 Testing Notification System\n');
console.log('Using configuration:');
console.log('- Email Host:', process.env.EMAIL_HOST);
console.log('- Email From:', process.env.EMAIL_FROM);
console.log('- Business Email:', process.env.BUSINESS_EMAIL);
console.log('- Twilio Configured:', !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN));
console.log('\n');

async function testNotifications() {
  // Test 1: Business Email Notification
  console.log('📧 Test 1: Sending payment notification to business...');
  try {
    await sendPaymentNotification(testDetails);
    console.log('✅ Business email sent successfully!\n');
  } catch (error) {
    console.error('❌ Business email failed:', error.message);
    console.error('Error details:', error);
    console.log('\n');
  }
  
  // Test 2: Customer Email Confirmation
  console.log('📧 Test 2: Sending confirmation to customer...');
  try {
    await sendAppointmentConfirmation(testDetails);
    console.log('✅ Customer email sent successfully!\n');
  } catch (error) {
    console.error('❌ Customer email failed:', error.message);
    console.log('\n');
  }
  
  // Test 3: Customer SMS
  if (process.env.TWILIO_ACCOUNT_SID) {
    console.log('📱 Test 3: Sending SMS to customer...');
    try {
      await sendSMSConfirmation(testDetails);
      console.log('✅ Customer SMS sent successfully!\n');
    } catch (error) {
      console.error('❌ Customer SMS failed:', error.message);
      console.log('\n');
    }
    
    // Test 4: Business SMS
    console.log('📱 Test 4: Sending SMS to business...');
    try {
      await sendBusinessSMS(testDetails);
      console.log('✅ Business SMS sent successfully!\n');
    } catch (error) {
      console.error('❌ Business SMS failed:', error.message);
      console.log('\n');
    }
  } else {
    console.log('⚠️  Skipping SMS tests - Twilio not configured\n');
  }
  
  console.log('🏁 Testing complete!');
  process.exit(0);
}

// Run tests
testNotifications().catch(error => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});