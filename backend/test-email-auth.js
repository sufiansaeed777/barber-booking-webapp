import 'dotenv/config';
import nodemailer from 'nodemailer';

console.log('🔧 Testing email authentication...');
console.log('Email Host:', process.env.EMAIL_HOST);
console.log('Email Port:', process.env.EMAIL_PORT);
console.log('Email User:', process.env.EMAIL_USER);
console.log('Business Email:', process.env.BUSINESS_EMAIL);

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  debug: true,
  logger: true
});

// Verify connection
transporter.verify(function(error, success) {
  if (error) {
    console.error('❌ Email authentication failed:', error);
    console.error('Error details:', {
      code: error.code,
      command: error.command,
      response: error.response
    });
  } else {
    console.log('✅ Email server is ready to send messages');
    
    // Try sending a test email
    const testEmail = {
      from: process.env.EMAIL_FROM,
      to: process.env.BUSINESS_EMAIL,
      subject: '🧪 Test Email - Uzzi Clips Booking System',
      html: `
        <h1>Test Email</h1>
        <p>This is a test email to verify the booking notification system is working.</p>
        <p>Sent at: ${new Date().toLocaleString('en-GB', { timeZone: 'Europe/London' })}</p>
      `
    };
    
    console.log('📤 Sending test email to:', process.env.BUSINESS_EMAIL);
    
    transporter.sendMail(testEmail, (err, info) => {
      if (err) {
        console.error('❌ Failed to send test email:', err);
      } else {
        console.log('✅ Test email sent successfully!');
        console.log('Message ID:', info.messageId);
        console.log('Response:', info.response);
      }
    });
  }
});