import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create a backup notification file when email/SMS fails
export const createBackupNotification = async (appointmentDetails, error) => {
  try {
    const timestamp = new Date().toISOString();
    const fileName = `notification-${timestamp.replace(/[:.]/g, '-')}.json`;
    const backupDir = path.join(__dirname, '..', 'backup-notifications');
    
    // Ensure backup directory exists
    await fs.mkdir(backupDir, { recursive: true });
    
    const notification = {
      timestamp,
      status: 'FAILED',
      error: error.message,
      errorCode: error.code,
      appointmentDetails: {
        customerName: appointmentDetails.customerName,
        customerPhone: appointmentDetails.customerPhone,
        customerEmail: appointmentDetails.customerEmail,
        serviceName: appointmentDetails.serviceName,
        servicePrice: appointmentDetails.servicePrice,
        appointmentDate: appointmentDetails.appointmentDate,
        appointmentTime: appointmentDetails.appointmentTime,
        depositPaid: appointmentDetails.depositPaid || 10,
        remainingBalance: appointmentDetails.remainingBalance || (appointmentDetails.servicePrice - 10)
      }
    };
    
    // Write to backup file
    const filePath = path.join(backupDir, fileName);
    await fs.writeFile(filePath, JSON.stringify(notification, null, 2));
    
    console.log('📝 Backup notification created:', fileName);
    
    // Also append to a daily log file
    const dailyLogFile = path.join(backupDir, `daily-${new Date().toISOString().split('T')[0]}.log`);
    const logEntry = `${timestamp} | ${appointmentDetails.customerName} | ${appointmentDetails.customerPhone} | ${appointmentDetails.appointmentDate} ${appointmentDetails.appointmentTime} | £${appointmentDetails.servicePrice} | ERROR: ${error.message}\n`;
    
    await fs.appendFile(dailyLogFile, logEntry);
    
    return filePath;
  } catch (backupError) {
    console.error('❌ Failed to create backup notification:', backupError);
    return null;
  }
};

// Check for pending notifications and alert
export const checkPendingNotifications = async () => {
  try {
    const backupDir = path.join(__dirname, '..', 'backup-notifications');
    const files = await fs.readdir(backupDir).catch(() => []);
    
    const pendingNotifications = [];
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(backupDir, file);
        const content = await fs.readFile(filePath, 'utf8');
        const notification = JSON.parse(content);
        
        // Only include notifications from the last 48 hours
        const notificationTime = new Date(notification.timestamp);
        const hoursSince = (Date.now() - notificationTime.getTime()) / (1000 * 60 * 60);
        
        if (hoursSince < 48) {
          pendingNotifications.push(notification);
        }
      }
    }
    
    return pendingNotifications;
  } catch (error) {
    console.error('❌ Error checking pending notifications:', error);
    return [];
  }
};

// Create an alert email for failed notifications
export const createAlertEmail = (pendingNotifications) => {
  if (!pendingNotifications.length) return null;
  
  let html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #f8d7da; border: 2px solid #f5c2c7; border-radius: 10px; padding: 20px; margin-bottom: 20px;">
        <h1 style="color: #842029; margin: 0;">⚠️ URGENT: Failed Booking Notifications</h1>
        <p style="color: #842029; margin-top: 10px;">The following bookings failed to send notifications and require manual attention:</p>
      </div>
      
      <div style="background-color: #fff3cd; border: 1px solid #ffecb5; border-radius: 8px; padding: 15px; margin-bottom: 20px;">
        <p style="margin: 0; color: #664d03; font-weight: bold;">
          ${pendingNotifications.length} failed notification(s) in the last 48 hours
        </p>
      </div>
  `;
  
  pendingNotifications.forEach((notification, index) => {
    const details = notification.appointmentDetails;
    html += `
      <div style="background-color: #f8f9fa; border: 1px solid #dee2e6; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
        <h3 style="margin: 0 0 10px 0; color: #495057;">Booking #${index + 1}</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 5px 0; font-weight: bold; width: 40%;">Customer:</td>
            <td style="padding: 5px 0;">${details.customerName}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-weight: bold;">Phone:</td>
            <td style="padding: 5px 0;">${details.customerPhone}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-weight: bold;">Email:</td>
            <td style="padding: 5px 0;">${details.customerEmail || 'Not provided'}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-weight: bold;">Service:</td>
            <td style="padding: 5px 0;">${details.serviceName}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-weight: bold;">Date/Time:</td>
            <td style="padding: 5px 0;">${details.appointmentDate} at ${details.appointmentTime}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-weight: bold;">Total Price:</td>
            <td style="padding: 5px 0;">£${details.servicePrice.toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-weight: bold;">Deposit Paid:</td>
            <td style="padding: 5px 0;">£${details.depositPaid.toFixed(2)} ✅</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-weight: bold;">Failed At:</td>
            <td style="padding: 5px 0; color: #dc3545;">${new Date(notification.timestamp).toLocaleString('en-GB')}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-weight: bold;">Error:</td>
            <td style="padding: 5px 0; color: #dc3545;">${notification.error}</td>
          </tr>
        </table>
      </div>
    `;
  });
  
  html += `
      <div style="background-color: #d1ecf1; border: 1px solid #bee5eb; border-radius: 8px; padding: 15px; margin-top: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #0c5460;">What to do:</h3>
        <ol style="margin: 0; padding-left: 20px; color: #0c5460;">
          <li>Contact each customer immediately to confirm their appointment</li>
          <li>Check your email settings are correct</li>
          <li>Consider enabling SMS notifications as a backup</li>
          <li>Save this email for your records</li>
        </ol>
      </div>
      
      <div style="text-align: center; margin-top: 20px; color: #6c757d; font-size: 12px;">
        <p>This is an automated alert from Uzzi Clips Booking System</p>
        <p>Generated at: ${new Date().toLocaleString('en-GB')}</p>
      </div>
    </div>
  `;
  
  return html;
};