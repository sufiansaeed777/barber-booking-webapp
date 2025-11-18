import twilio from 'twilio';

// Initialize Twilio client
const createTwilioClient = () => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  
  if (!accountSid || !authToken) {
    console.warn('⚠️ Twilio credentials not configured - SMS notifications disabled');
    return null;
  }
  
  return twilio(accountSid, authToken);
};

// Format phone number to E.164 format
const formatPhoneNumber = (phone) => {
  // Remove all non-numeric characters
  let cleaned = phone.replace(/\D/g, '');
  
  // Handle UK numbers
  if (cleaned.startsWith('0')) {
    cleaned = '44' + cleaned.substring(1);
  }
  
  // Add + if not present
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }
  
  return cleaned;
};

// Send SMS confirmation to customer
export const sendSMSConfirmation = async (details) => {
  const client = createTwilioClient();
  
  if (!client) {
    console.log('📱 SMS disabled - Twilio not configured');
    return null;
  }
  
  const {
    customerPhone,
    customerName,
    serviceName,
    appointmentDate,
    appointmentTime,
    servicePrice,
    fadeStyle
  } = details;
  
  if (!customerPhone) {
    console.log('📱 No customer phone number provided - skipping SMS');
    return null;
  }
  
  try {
    const formattedPhone = formatPhoneNumber(customerPhone);
    const fromPhone = process.env.TWILIO_PHONE_NUMBER;
    
    if (!fromPhone) {
      console.error('❌ TWILIO_PHONE_NUMBER not configured');
      return null;
    }
    
    // Format date nicely
    const dateStr = appointmentDate 
      ? new Date(appointmentDate).toLocaleDateString('en-GB', { 
          weekday: 'short', 
          day: 'numeric', 
          month: 'short' 
        })
      : 'TBC';
    
    // Build SMS message
    let message = `Hi ${customerName}! Your appointment at Uzzi Clips is confirmed:\n\n`;
    message += `📅 ${dateStr} at ${appointmentTime || 'TBC'}\n`;
    message += `✂️ ${serviceName}`;
    
    if (fadeStyle && fadeStyle !== 'none') {
      const fadeStyleFormatted = fadeStyle.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
      message += ` (${fadeStyleFormatted})`;
    }
    
    message += `\n💷 Total: £${servicePrice.toFixed(2)} (£10 deposit paid)\n\n`;
    message += `📍 Unit 5, 24 Queen St, Gravesend DA12 2EE\n`;
    message += `Please bring £${(servicePrice - 10).toFixed(2)} cash for balance.`;
    
    console.log('📱 Sending SMS to:', formattedPhone);
    
    const sms = await client.messages.create({
      body: message,
      from: fromPhone,
      to: formattedPhone
    });
    
    console.log('✅ SMS sent successfully:', sms.sid);
    return sms;
    
  } catch (error) {
    console.error('❌ SMS sending failed:', error.message);
    
    // Log details for debugging
    console.error('SMS Error Details:', {
      code: error.code,
      status: error.status,
      customerPhone: details.customerPhone,
      timestamp: new Date().toISOString()
    });
    
    // Don't throw - SMS is optional
    return null;
  }
};

// Send SMS notification to business owner
export const sendBusinessSMS = async (details) => {
  const client = createTwilioClient();
  
  if (!client) {
    return null;
  }
  
  const businessPhone = process.env.BUSINESS_PHONE;
  if (!businessPhone) {
    console.log('📱 No business phone configured - skipping business SMS');
    return null;
  }
  
  const {
    customerName,
    customerPhone,
    serviceName,
    appointmentDate,
    appointmentTime,
    servicePrice
  } = details;
  
  try {
    const formattedPhone = formatPhoneNumber(businessPhone);
    const fromPhone = process.env.TWILIO_PHONE_NUMBER;
    
    // Format date nicely
    const dateStr = appointmentDate 
      ? new Date(appointmentDate).toLocaleDateString('en-GB', { 
          weekday: 'short', 
          day: 'numeric', 
          month: 'short' 
        })
      : 'TBC';
    
    // Build SMS message
    let message = `💰 NEW BOOKING!\n\n`;
    message += `Customer: ${customerName}\n`;
    message += `Phone: ${customerPhone}\n`;
    message += `Service: ${serviceName}\n`;
    message += `Date: ${dateStr} at ${appointmentTime || 'TBC'}\n`;
    message += `Total: £${servicePrice.toFixed(2)}\n`;
    message += `Deposit: £10 PAID ✅`;
    
    console.log('📱 Sending business SMS to:', formattedPhone);
    
    const sms = await client.messages.create({
      body: message,
      from: fromPhone,
      to: formattedPhone
    });
    
    console.log('✅ Business SMS sent successfully:', sms.sid);
    return sms;
    
  } catch (error) {
    console.error('❌ Business SMS failed:', error.message);
    return null;
  }
};