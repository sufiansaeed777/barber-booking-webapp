import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { sendInquiryNotification } from './utils/email.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Test server is running' });
});

// Contact inquiry route
app.post('/api/contact/inquiry', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    
    console.log('Received contact inquiry:', { name, email, phone, message });
    
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }
    
    await sendInquiryNotification({
      customerName: name,
      customerEmail: email,
      customerPhone: phone || 'Not provided',
      message
    });
    
    res.json({ message: 'Inquiry sent successfully' });
  } catch (error) {
    console.error('Contact error:', error);
    res.status(500).json({ message: 'Failed to send inquiry: ' + error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
  console.log(`Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  console.log('\nEmail Configuration:');
  console.log(`- Host: ${process.env.EMAIL_HOST}`);
  console.log(`- Port: ${process.env.EMAIL_PORT}`);
  console.log(`- User: ${process.env.EMAIL_USER}`);
  console.log(`- From: ${process.env.EMAIL_FROM}`);
  console.log(`- Business Email: ${process.env.BUSINESS_EMAIL}`);
  console.log(`- Test Mode: ${process.env.TEST_MODE}`);
});