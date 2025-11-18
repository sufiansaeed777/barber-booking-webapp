import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createTransport } from 'nodemailer';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Create email transporter
const createEmailTransporter = () => {
  return createTransport({
    host: process.env.EMAIL_HOST || 'mail.privateemail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Contact form endpoint
app.post('/api/contact/inquiry', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }
    
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: process.env.BUSINESS_EMAIL || 'Robel@uzziclips.vip',
      subject: '📧 New Customer Inquiry - Uzzi Clips Barber Shop',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f8f9fa; border-radius: 10px; padding: 30px; margin-bottom: 20px;">
            <h1 style="color: #333; margin-bottom: 20px;">New Customer Inquiry 📮</h1>
            
            <div style="background-color: white; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
              <h2 style="color: #666; font-size: 18px; margin-bottom: 15px;">Customer Details:</h2>
              <p style="margin: 5px 0;"><strong>Name:</strong> ${name}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
              <p style="margin: 5px 0;"><strong>Phone:</strong> ${phone || 'Not provided'}</p>
            </div>
            
            <div style="background-color: white; border-radius: 8px; padding: 20px;">
              <h2 style="color: #666; font-size: 18px; margin-bottom: 15px;">Message:</h2>
              <p style="margin: 0; line-height: 1.6; white-space: pre-wrap;">${message}</p>
            </div>
            
            <div style="background-color: #e3f2fd; border-radius: 8px; padding: 15px; margin-top: 20px;">
              <p style="margin: 0; color: #1976d2; font-size: 14px;">
                💡 Tip: Reply directly to this email to respond to the customer
              </p>
            </div>
          </div>
          
          <div style="text-align: center; color: #666; font-size: 12px;">
            <p>This is an automated notification from Uzzi Clips Booking System</p>
          </div>
        </div>
      `,
      replyTo: email
    };
    
    await transporter.sendMail(mailOptions);
    console.log('Inquiry email sent successfully to:', process.env.BUSINESS_EMAIL);
    res.json({ message: 'Inquiry sent successfully' });
    
  } catch (error) {
    console.error('Error sending inquiry:', error);
    res.status(500).json({ message: 'Failed to send inquiry', error: error.message });
  }
});

// Test email endpoint
app.get('/api/test-email', async (req, res) => {
  try {
    const transporter = createEmailTransporter();
    
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.BUSINESS_EMAIL || 'Robel@uzziclips.vip',
      subject: '🧪 Test Email - Uzzi Clips',
      text: 'This is a test email to verify the email configuration is working correctly.'
    });
    
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ message: 'Failed to send test email', error: error.message });
  }
});

// Stripe Checkout Session endpoint
app.post('/api/payments/create-checkout-session', async (req, res) => {
  try {
    const { appointmentId } = req.body;
    
    // For testing, create a mock Stripe session
    const sessionId = 'cs_test_' + Date.now();
    const checkoutUrl = `https://checkout.stripe.com/pay/${sessionId}#mock`;
    
    res.json({
      sessionId: sessionId,
      url: checkoutUrl
    });
  } catch (error) {
    console.error('Stripe session error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Mock Stripe webhook for testing email
app.post('/api/payments/test-payment-email', async (req, res) => {
  try {
    const transporter = createEmailTransporter();
    
    // Send payment notification
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: process.env.BUSINESS_EMAIL || 'robel@uzziclips.vip',
      subject: '💰 New Payment Received - Uzzi Clips Barber Shop',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f8f9fa; border-radius: 10px; padding: 30px; margin-bottom: 20px;">
            <h1 style="color: #333; margin-bottom: 20px;">New Payment Received! 🎉</h1>
            
            <div style="background-color: white; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
              <h2 style="color: #666; font-size: 18px; margin-bottom: 15px;">Customer Details:</h2>
              <p style="margin: 5px 0;"><strong>Name:</strong> Test Customer</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> test@example.com</p>
              <p style="margin: 5px 0;"><strong>Phone:</strong> +44 7123 456789</p>
            </div>
            
            <div style="background-color: white; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
              <h2 style="color: #666; font-size: 18px; margin-bottom: 15px;">Appointment Details:</h2>
              <p style="margin: 5px 0;"><strong>Service:</strong> Premium Haircut</p>
              <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
              <p style="margin: 5px 0;"><strong>Time:</strong> 2:00 PM</p>
              <p style="margin: 5px 0;"><strong>Total Price:</strong> £27.00</p>
              <p style="margin: 5px 0;"><strong>Deposit Paid:</strong> £10.00</p>
              <p style="margin: 5px 0;"><strong>Balance Due:</strong> £17.00</p>
            </div>
            
            <div style="background-color: #d4edda; border-radius: 8px; padding: 20px;">
              <p style="margin: 0; color: #155724;"><strong>Payment Method:</strong> Stripe</p>
              <p style="margin: 10px 0 0 0; color: #155724;"><strong>Status:</strong> ✅ Deposit Received</p>
              <p style="margin: 10px 0 0 0; color: #155724; font-size: 14px;"><em>Customer will pay remaining balance at the shop</em></p>
            </div>
          </div>
          
          <div style="text-align: center; color: #666; font-size: 12px;">
            <p>This is an automated notification from Uzzi Clips Booking System</p>
          </div>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    console.log('Payment notification sent successfully to:', process.env.BUSINESS_EMAIL);
    res.json({ message: 'Payment notification sent successfully' });
    
  } catch (error) {
    console.error('Error sending payment notification:', error);
    res.status(500).json({ message: 'Failed to send payment notification', error: error.message });
  }
});

const PORT = process.env.PORT || 5002;

app.listen(PORT, () => {
  console.log(`Standalone email server running on port ${PORT}`);
  console.log('Email configuration:');
  console.log('- Host:', process.env.EMAIL_HOST);
  console.log('- Port:', process.env.EMAIL_PORT);
  console.log('- User:', process.env.EMAIL_USER);
  console.log('- From:', process.env.EMAIL_FROM);
  console.log('- Business Email:', process.env.BUSINESS_EMAIL);
});