import dotenv from 'dotenv';
import { sendPaymentNotification } from './utils/email.js';

// Load environment variables
dotenv.config();

console.log('Testing email configuration...');
console.log('Email Host:', process.env.EMAIL_HOST);
console.log('Email Port:', process.env.EMAIL_PORT);
console.log('Email User:', process.env.EMAIL_USER);
console.log('Email From:', process.env.EMAIL_FROM);
console.log('Business Email:', process.env.BUSINESS_EMAIL);
console.log('Test Mode:', process.env.TEST_MODE);

async function testEmail() {
  try {
    console.log('\nSending test email...');
    
    await sendPaymentNotification({
      customerName: 'Test Customer',
      customerEmail: 'test@example.com',
      customerPhone: '07123456789',
      serviceName: 'Test Service - Adult Full Package',
      servicePrice: 27,
      appointmentDate: '2025-07-25',
      appointmentTime: '14:00',
      paymentMethod: 'Stripe (Test)',
      fadeStyle: 'taper-fade',
      addOns: []
    });
    
    console.log('\n✅ Test email sent successfully!');
    console.log('Check the email at:', process.env.BUSINESS_EMAIL || 'robel@uzziclips.vip');
  } catch (error) {
    console.error('\n❌ Failed to send test email:', error.message);
    console.error('Error details:', error);
    
    if (error.code === 'EAUTH') {
      console.error('\n🔐 Authentication failed. Please check:');
      console.error('1. Email username and password are correct');
      console.error('2. App-specific password is used if 2FA is enabled');
      console.error('3. Less secure app access is enabled (if using Gmail)');
    }
    
    if (error.code === 'ECONNECTION') {
      console.error('\n🌐 Connection failed. Please check:');
      console.error('1. Email host and port are correct');
      console.error('2. Firewall is not blocking the connection');
      console.error('3. SMTP service is enabled for your email account');
    }
  }
}

testEmail();