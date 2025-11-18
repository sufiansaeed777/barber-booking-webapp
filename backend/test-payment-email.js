import express from 'express';
import 'dotenv/config';
import { sendPaymentNotification } from './utils/email.js';

const router = express.Router();

// Test endpoint to send payment email
router.get('/api/test-payment-email', async (req, res) => {
  try {
    console.log('Sending test payment email...');
    
    await sendPaymentNotification({
      customerName: 'Test Customer',
      customerEmail: 'test@example.com',
      customerPhone: '+44 7123 456789',
      serviceName: 'Premium Haircut',
      servicePrice: 27,
      appointmentDate: new Date().toLocaleDateString(),
      appointmentTime: '2:00 PM',
      paymentMethod: 'Stripe (Test)',
      fadeStyle: 'skin-fade'
    });
    
    console.log('Test payment email sent successfully!');
    res.json({ 
      success: true, 
      message: 'Test payment email sent to ' + process.env.BUSINESS_EMAIL 
    });
    
  } catch (error) {
    console.error('Error sending test payment email:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;