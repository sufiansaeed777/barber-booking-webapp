import { createTransport } from 'nodemailer';
import { checkPendingNotifications, createAlertEmail } from './notification-backup.js';

// Send alert email with retry logic
const sendAlertWithRetry = async (html, recipientEmail) => {
  const transporter = createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: recipientEmail,
    subject: '🚨 URGENT: Failed Booking Notifications - Manual Action Required',
    html: html,
    priority: 'high',
    headers: {
      'X-Priority': '1',
      'Importance': 'high'
    }
  };
  
  let attempts = 0;
  const maxAttempts = 3;
  
  while (attempts < maxAttempts) {
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('✅ Alert email sent successfully:', info.messageId);
      return info;
    } catch (error) {
      attempts++;
      console.error(`❌ Alert email attempt ${attempts} failed:`, error.message);
      
      if (attempts < maxAttempts) {
        // Wait before retry (exponential backoff)
        const delay = 1000 * Math.pow(2, attempts);
        console.log(`⏳ Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw new Error('Failed to send alert email after all attempts');
};

// Monitor webhook failures and send alerts
export const monitorWebhookFailures = async () => {
  try {
    console.log('🔍 Checking for failed notifications...');
    
    const pendingNotifications = await checkPendingNotifications();
    
    if (pendingNotifications.length > 0) {
      console.log(`⚠️ Found ${pendingNotifications.length} failed notifications`);
      
      const alertHtml = createAlertEmail(pendingNotifications);
      const businessEmail = process.env.BUSINESS_EMAIL || 'robel@uzziclips.vip';
      
      // Try to send alert email
      try {
        await sendAlertWithRetry(alertHtml, businessEmail);
        console.log('✅ Alert sent to business owner');
      } catch (emailError) {
        console.error('❌ CRITICAL: Could not send alert email:', emailError);
        
        // Log critical failure
        console.error('🚨 MANUAL CHECK REQUIRED - Failed notifications:', 
          pendingNotifications.map(n => ({
            customer: n.appointmentDetails.customerName,
            phone: n.appointmentDetails.customerPhone,
            date: n.appointmentDetails.appointmentDate,
            time: n.appointmentDetails.appointmentTime
          }))
        );
      }
      
      return pendingNotifications;
    } else {
      console.log('✅ No failed notifications found');
      return [];
    }
  } catch (error) {
    console.error('❌ Error monitoring webhook failures:', error);
    return [];
  }
};

// Run periodic monitoring (every 30 minutes)
export const startWebhookMonitoring = () => {
  // Initial check after 1 minute
  setTimeout(() => {
    monitorWebhookFailures();
  }, 60000);
  
  // Then check every 30 minutes
  setInterval(() => {
    monitorWebhookFailures();
  }, 30 * 60 * 1000);
  
  console.log('🚀 Webhook monitoring started');
};