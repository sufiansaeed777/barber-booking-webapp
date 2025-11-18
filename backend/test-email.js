import dotenv from 'dotenv';
import { createTransport } from 'nodemailer';

// Load environment variables
dotenv.config();

// Test email configuration
async function testEmail() {
  console.log('Testing email configuration...\n');
  
  // Display current configuration (without password)
  console.log('Current Email Configuration:');
  console.log('- Host:', process.env.EMAIL_HOST);
  console.log('- Port:', process.env.EMAIL_PORT);
  console.log('- User:', process.env.EMAIL_USER);
  console.log('- From:', process.env.EMAIL_FROM);
  console.log('- Business Email:', process.env.BUSINESS_EMAIL);
  console.log('- Password:', process.env.EMAIL_PASS ? '***SET***' : '***NOT SET***');
  console.log('\n');
  
  // Create transporter
  const transporter = createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  
  // Test connection
  try {
    console.log('Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection successful!\n');
    
    // Send test email
    console.log('Sending test email...');
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.BUSINESS_EMAIL,
      subject: '🧪 Test Email - Uzzi Clips Booking System',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Email Configuration Test Successful! ✅</h2>
          <p>This is a test email from your Uzzi Clips booking system.</p>
          <p>If you're receiving this, your email configuration is working correctly.</p>
          <hr>
          <p><strong>Configuration Details:</strong></p>
          <ul>
            <li>SMTP Host: ${process.env.EMAIL_HOST}</li>
            <li>From Address: ${process.env.EMAIL_FROM}</li>
            <li>Business Email: ${process.env.BUSINESS_EMAIL}</li>
          </ul>
          <hr>
          <p style="color: #666; font-size: 12px;">
            Sent at: ${new Date().toLocaleString()}
          </p>
        </div>
      `
    });
    
    console.log('✅ Test email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('\nPlease check your inbox at:', process.env.BUSINESS_EMAIL);
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.error('\nTroubleshooting tips:');
    console.error('1. Check your EMAIL_PASS in the .env file');
    console.error('2. Verify the SMTP settings with your email provider');
    console.error('3. Make sure the email account allows SMTP access');
    console.error('4. Some providers require app-specific passwords');
  }
}

// Run the test
testEmail().catch(console.error);