import express from 'express';
import { sendInquiryNotification } from '../utils/email.js';

const router = express.Router();

// Handle contact form inquiries
router.post('/inquiry', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    
    // Validate required fields
    if (!name || !phone || !message) {
      return res.status(400).json({ 
        success: false,
        message: 'Name, phone, and message are required' 
      });
    }
    
    // Send inquiry notification email
    await sendInquiryNotification({
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      message: message
    });
    
    res.json({ 
      success: true,
      message: 'Your message has been sent successfully' 
    });
  } catch (error) {
    console.error('Error handling contact inquiry:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to send message. Please try again later.' 
    });
  }
});

export default router;