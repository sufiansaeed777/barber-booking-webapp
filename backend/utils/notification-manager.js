import { sendPaymentNotification, sendAppointmentConfirmation } from './email.js';
import { sendSMSConfirmation, sendBusinessSMS } from './sms.js';
import { sendTelegramNotification } from './telegram-notify.js';
import { createBackupNotification } from './notification-backup.js';

// Send notifications through all available channels
export const sendAllNotifications = async (appointmentDetails, sessionId) => {
  console.log('🚀 Starting multi-channel notification process...');
  
  const results = {
    businessEmail: false,
    customerEmail: false,
    businessSMS: false,
    customerSMS: false,
    telegram: false,
    anySuccessful: false
  };
  
  // Array to track all notification attempts
  const notifications = [];
  
  // 1. Business Email (CRITICAL)
  notifications.push(
    sendPaymentNotification(appointmentDetails)
      .then(() => {
        results.businessEmail = true;
        results.anySuccessful = true;
        console.log('✅ Business email sent');
      })
      .catch(error => {
        console.error('❌ Business email failed:', error.message);
        return createBackupNotification(appointmentDetails, error);
      })
  );
  
  // 2. Telegram (Instant notification)
  notifications.push(
    sendTelegramNotification(appointmentDetails)
      .then((result) => {
        if (result) {
          results.telegram = true;
          results.anySuccessful = true;
          console.log('✅ Telegram notification sent');
        }
      })
      .catch(error => {
        console.error('❌ Telegram failed:', error.message);
      })
  );
  
  // 3. Business SMS
  notifications.push(
    sendBusinessSMS(appointmentDetails)
      .then((result) => {
        if (result) {
          results.businessSMS = true;
          results.anySuccessful = true;
          console.log('✅ Business SMS sent');
        }
      })
      .catch(error => {
        console.error('❌ Business SMS failed:', error.message);
      })
  );
  
  // 4. Customer Email (if provided)
  if (appointmentDetails.customerEmail && appointmentDetails.customerEmail !== 'Not provided') {
    notifications.push(
      sendAppointmentConfirmation(appointmentDetails)
        .then(() => {
          results.customerEmail = true;
          console.log('✅ Customer email sent');
        })
        .catch(error => {
          console.error('❌ Customer email failed:', error.message);
        })
    );
  }
  
  // 5. Customer SMS (if provided)
  if (appointmentDetails.customerPhone && appointmentDetails.customerPhone !== 'Not provided') {
    notifications.push(
      sendSMSConfirmation(appointmentDetails)
        .then((result) => {
          if (result) {
            results.customerSMS = true;
            console.log('✅ Customer SMS sent');
          }
        })
        .catch(error => {
          console.error('❌ Customer SMS failed:', error.message);
        })
    );
  }
  
  // Wait for all notifications to complete
  await Promise.allSettled(notifications);
  
  // Log final results
  console.log('📊 Notification Summary:', {
    businessEmail: results.businessEmail ? '✅' : '❌',
    telegram: results.telegram ? '✅' : '❌',
    businessSMS: results.businessSMS ? '✅' : '❌',
    customerEmail: results.customerEmail ? '✅' : '❌',
    customerSMS: results.customerSMS ? '✅' : '❌',
    anySuccessful: results.anySuccessful,
    sessionId: sessionId
  });
  
  // CRITICAL: If NO notifications were sent successfully
  if (!results.anySuccessful) {
    console.error('🚨🚨🚨 CRITICAL FAILURE: ALL NOTIFICATIONS FAILED! 🚨🚨🚨');
    console.error('URGENT: Manual intervention required for booking:', {
      customer: appointmentDetails.customerName,
      phone: appointmentDetails.customerPhone,
      date: appointmentDetails.appointmentDate,
      time: appointmentDetails.appointmentTime,
      service: appointmentDetails.serviceName,
      amount: `£${appointmentDetails.servicePrice}`
    });
    
    // Create critical backup notification
    await createBackupNotification(appointmentDetails, {
      message: 'ALL_CHANNELS_FAILED',
      code: 'CRITICAL'
    });
  }
  
  return results;
};

// Quick notification test
export const testNotificationChannels = async () => {
  const testDetails = {
    customerName: 'Test Customer',
    customerEmail: process.env.TEST_EMAIL || process.env.BUSINESS_EMAIL,
    customerPhone: process.env.BUSINESS_PHONE,
    serviceName: 'Test Service',
    servicePrice: 30,
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '14:00',
    paymentMethod: 'Test',
    depositPaid: 10,
    remainingBalance: 20
  };
  
  console.log('🧪 Testing all notification channels...\n');
  
  const results = await sendAllNotifications(testDetails, 'test-session-id');
  
  console.log('\n📋 Test Results:');
  console.log('Business Email:', results.businessEmail ? '✅ Working' : '❌ Failed');
  console.log('Telegram:', results.telegram ? '✅ Working' : '❌ Failed/Not configured');
  console.log('Business SMS:', results.businessSMS ? '✅ Working' : '❌ Failed/Not configured');
  console.log('Customer Email:', results.customerEmail ? '✅ Working' : '❌ Failed');
  console.log('Customer SMS:', results.customerSMS ? '✅ Working' : '❌ Failed/Not configured');
  
  if (!results.anySuccessful) {
    console.log('\n⚠️ WARNING: No notification channels are working!');
    console.log('Please check your configuration in the .env file');
  }
  
  return results;
};