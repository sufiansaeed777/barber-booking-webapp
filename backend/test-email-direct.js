import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

async function testEmail() {
  console.log('Testing email configuration...');
  console.log('EMAIL_HOST:', process.env.EMAIL_HOST);
  console.log('EMAIL_PORT:', process.env.EMAIL_PORT);
  console.log('EMAIL_USER:', process.env.EMAIL_USER);
  console.log('EMAIL_FROM:', process.env.EMAIL_FROM);
  console.log('BUSINESS_EMAIL:', process.env.BUSINESS_EMAIL);
  
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    // Verify connection
    console.log('\nVerifying connection...');
    await transporter.verify();
    console.log('✅ Email server connection successful!');

    // Send test email
    console.log('\nSending test email...');
    const info = await transporter.sendMail({
      from: `"Uzzi Clips Test" <${process.env.EMAIL_FROM}>`,
      to: process.env.BUSINESS_EMAIL,
      subject: 'Test Email from Barber Booking System',
      text: 'This is a test email to verify email configuration is working correctly.',
      html: '<p>This is a <strong>test email</strong> to verify email configuration is working correctly.</p>'
    });

    console.log('✅ Email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    if (error.code === 'EAUTH') {
      console.error('Authentication failed. Check your email credentials.');
    } else if (error.code === 'ECONNECTION') {
      console.error('Connection failed. Check your email host and port settings.');
    }
    console.error('Full error:', error);
  }
}

testEmail();