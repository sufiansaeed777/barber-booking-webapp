import { createTransport } from 'nodemailer';

// Create transporter
const createTransporter = () => {
  return createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Retry helper function
const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      console.log(`❌ Attempt ${i + 1} failed:`, error.message);
      
      if (i < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, i);
        console.log(`⏳ Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
};

// Send payment notification to business owner
export const sendPaymentNotification = async (details) => {
  console.log('📧 Starting email send process...');
  console.log('Email details:', {
    to: process.env.BUSINESS_EMAIL || 'robel@uzziclips.vip',
    customerName: details.customerName,
    serviceName: details.serviceName,
    appointmentDate: details.appointmentDate
  });
  
  const transporter = createTransporter();
  
  const {
    customerName,
    customerEmail,
    customerPhone,
    serviceName,
    servicePrice,
    appointmentDate,
    appointmentTime,
    paymentMethod,
    fadeStyle,
    addOns
  } = details;
  
  // Use test email if in test mode
  const recipientEmail = process.env.TEST_MODE === 'true' 
    ? process.env.TEST_EMAIL 
    : (process.env.BUSINESS_EMAIL || 'Robel@uzziclips.vip');
  
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: recipientEmail,
    subject: process.env.TEST_MODE === 'true' 
      ? '🧪 [TEST] New Payment Received - Uzzi Clips Barber Shop'
      : '💰 New Payment Received - Uzzi Clips Barber Shop',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f8f9fa; border-radius: 10px; padding: 30px; margin-bottom: 20px;">
          <h1 style="color: #333; margin-bottom: 20px;">New Payment Received! 🎉</h1>
          <p style="color: #666; font-size: 14px; margin-bottom: 20px;">Booking made at: ${new Date().toLocaleString('en-GB', { timeZone: 'Europe/London', dateStyle: 'full', timeStyle: 'medium' })}</p>
          
          <div style="background-color: white; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
            <h2 style="color: #666; font-size: 18px; margin-bottom: 15px;">Customer Details:</h2>
            <p style="margin: 5px 0;"><strong>Name:</strong> ${customerName}</p>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${customerEmail || 'Not provided'}</p>
            <p style="margin: 5px 0;"><strong>Phone:</strong> ${customerPhone}</p>
          </div>
          
          <div style="background-color: white; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
            <h2 style="color: #666; font-size: 18px; margin-bottom: 15px;">Appointment Details:</h2>
            <p style="margin: 5px 0;"><strong>Service:</strong> ${serviceName}</p>
            ${fadeStyle && fadeStyle !== 'none' ? `<p style="margin: 5px 0;"><strong>Fade Style:</strong> ${fadeStyle.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</p>` : ''}
            ${addOns && addOns.length > 0 ? `
              <div style="margin: 10px 0;">
                <strong>Add-ons:</strong>
                <ul style="margin: 5px 0 5px 20px;">
                  ${addOns.map(addon => `<li>${addon.name} - £${addon.price.toFixed(2)}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
            <p style="margin: 5px 0;"><strong>Date:</strong> ${appointmentDate ? new Date(appointmentDate).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'To be confirmed'}</p>
            <p style="margin: 5px 0;"><strong>Time:</strong> ${appointmentTime || 'To be confirmed'}</p>
            <p style="margin: 5px 0;"><strong>Total Price:</strong> £${servicePrice.toFixed(2)}</p>
            <p style="margin: 5px 0;"><strong>Deposit Paid:</strong> £10.00</p>
            <p style="margin: 5px 0;"><strong>Balance Due:</strong> £${(servicePrice - 10).toFixed(2)}</p>
          </div>
          
          <div style="background-color: #d4edda; border-radius: 8px; padding: 20px;">
            <p style="margin: 0; color: #155724;"><strong>Payment Method:</strong> ${paymentMethod}</p>
            <p style="margin: 10px 0 0 0; color: #155724;"><strong>Status:</strong> ✅ Deposit Received</p>
            <p style="margin: 10px 0 0 0; color: #155724; font-size: 14px;"><em>Customer will pay remaining balance at the shop</em></p>
          </div>
        </div>
        
        <div style="text-align: center; color: #666; font-size: 12px;">
          <p>This is an automated notification from Uzzi Clips Booking System</p>
          <p style="margin-top: 10px;">📍 ${process.env.BUSINESS_ADDRESS || 'Unit 5, 24 Queen Street, Gravesend, DA12 2EE'}</p>
        </div>
      </div>
    `
  };
  
  try {
    console.log('📤 Attempting to send email to:', recipientEmail);
    console.log('Using SMTP:', {
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      from: process.env.EMAIL_FROM
    });
    
    // Use retry logic for email sending
    const info = await retryWithBackoff(async () => {
      return await transporter.sendMail(mailOptions);
    });
    
    console.log('✅ Payment notification sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
    
    // Log success to help with debugging
    console.log('📊 Email sent to business:', {
      recipient: recipientEmail,
      customerName: details.customerName,
      appointmentDate: details.appointmentDate,
      appointmentTime: details.appointmentTime,
      timestamp: new Date().toISOString()
    });
    
    return info;
  } catch (error) {
    console.error('❌ Error sending payment notification after retries:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    // Log failed email details for manual recovery
    console.error('🚨 FAILED EMAIL DETAILS - Manual intervention may be required:', {
      recipient: recipientEmail,
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      serviceName: details.serviceName,
      appointmentDate: details.appointmentDate,
      appointmentTime: details.appointmentTime,
      timestamp: new Date().toISOString()
    });
    
    throw error;
  }
};

// Send inquiry notification to business owner
export const sendInquiryNotification = async (details) => {
  const transporter = createTransporter();
  
  const {
    customerName,
    customerEmail,
    customerPhone,
    message
  } = details;
  
  // Use test email if in test mode
  const recipientEmail = process.env.TEST_MODE === 'true' 
    ? process.env.TEST_EMAIL 
    : (process.env.BUSINESS_EMAIL || 'Robel@uzziclips.vip');
    
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: recipientEmail,
    subject: process.env.TEST_MODE === 'true'
      ? '🧪 [TEST] New Customer Inquiry - Uzzi Clips Barber Shop'
      : '📧 New Customer Inquiry - Uzzi Clips Barber Shop',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f8f9fa; border-radius: 10px; padding: 30px; margin-bottom: 20px;">
          <h1 style="color: #333; margin-bottom: 20px;">New Customer Inquiry 📮</h1>
          
          <div style="background-color: white; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
            <h2 style="color: #666; font-size: 18px; margin-bottom: 15px;">Customer Details:</h2>
            <p style="margin: 5px 0;"><strong>Name:</strong> ${customerName}</p>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${customerEmail}</p>
            <p style="margin: 5px 0;"><strong>Phone:</strong> ${customerPhone}</p>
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
          <p style="margin-top: 10px;">📍 ${process.env.BUSINESS_ADDRESS || 'Unit 5, 24 Queen Street, Gravesend, DA12 2EE'}</p>
        </div>
      </div>
    `,
    replyTo: customerEmail
  };
  
  try {
    // Use retry logic for email sending
    const info = await retryWithBackoff(async () => {
      return await transporter.sendMail(mailOptions);
    });
    
    console.log('✅ Inquiry notification sent successfully');
    console.log('Message ID:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Error sending inquiry notification after retries:', error);
    console.error('🚨 FAILED INQUIRY EMAIL:', {
      customerName: details.customerName,
      customerEmail: details.customerEmail,
      timestamp: new Date().toISOString()
    });
    throw error;
  }
};

// Send appointment confirmation to customer (optional)
export const sendAppointmentConfirmation = async (details) => {
  const transporter = createTransporter();
  
  const {
    customerName,
    customerEmail,
    serviceName,
    appointmentDate,
    appointmentTime,
    servicePrice,
    fadeStyle
  } = details;
  
  if (!customerEmail) return; // Skip if no email provided
  
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: customerEmail,
    subject: 'Appointment Confirmation - Uzzi Clips Barber Shop',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f8f9fa; border-radius: 10px; padding: 30px;">
          <h1 style="color: #333; margin-bottom: 20px;">Appointment Confirmed! ✂️</h1>
          
          <p>Hi ${customerName},</p>
          <p>Your appointment has been confirmed. We look forward to seeing you!</p>
          
          <div style="background-color: white; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h2 style="color: #666; font-size: 18px; margin-bottom: 15px;">Appointment Details:</h2>
            <p style="margin: 5px 0;"><strong>Service:</strong> ${serviceName}</p>
            ${fadeStyle && fadeStyle !== 'none' ? `<p style="margin: 5px 0;"><strong>Fade Style:</strong> ${fadeStyle.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</p>` : ''}
            <p style="margin: 5px 0;"><strong>Date:</strong> ${appointmentDate ? new Date(appointmentDate).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'To be confirmed'}</p>
            <p style="margin: 5px 0;"><strong>Time:</strong> ${appointmentTime || 'To be confirmed'}</p>
            <p style="margin: 5px 0;"><strong>Total Price:</strong> £${servicePrice.toFixed(2)}</p>
            <p style="margin: 5px 0;"><strong>Deposit Paid:</strong> £10.00</p>
            <p style="margin: 5px 0;"><strong>Balance Due at Shop:</strong> £${(servicePrice - 10).toFixed(2)}</p>
          </div>
          
          <div style="background-color: #fff3cd; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
            <p style="margin: 0; color: #856404;">
              📍 Location: ${process.env.BUSINESS_ADDRESS || 'Unit 5, 24 Queen Street, Gravesend, DA12 2EE'}<br>
              💷 Please bring £${(servicePrice - 10).toFixed(2)} cash for the remaining balance<br>
              📞 Need to reschedule? Contact us immediately
            </p>
          </div>
          
          <div style="background-color: #f8d7da; border-radius: 8px; padding: 15px;">
            <p style="margin: 0; color: #721c24; font-size: 14px;">
              <strong>Cancellation Policy:</strong><br>
              • Free cancellation up to 36 hours before your appointment<br>
              • Deposit is non-refundable for late cancellations or no-shows
            </p>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
          <p>Thank you for choosing Uzzi Clips!</p>
          <p style="margin-top: 10px;">📍 ${process.env.BUSINESS_ADDRESS || 'Unit 5, 24 Queen Street, Gravesend, DA12 2EE'}</p>
        </div>
      </div>
    `
  };
  
  try {
    // Use retry logic for email sending
    const info = await retryWithBackoff(async () => {
      return await transporter.sendMail(mailOptions);
    }, 2); // Fewer retries for customer emails
    
    console.log('✅ Appointment confirmation sent to customer');
    console.log('Message ID:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Error sending appointment confirmation after retries:', error);
    console.error('Customer email details:', {
      customerEmail: customerEmail,
      customerName: customerName,
      timestamp: new Date().toISOString()
    });
    // Don't throw error as this is optional
  }
};