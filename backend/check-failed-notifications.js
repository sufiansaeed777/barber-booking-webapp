import 'dotenv/config';
import { monitorWebhookFailures } from './utils/webhook-monitor.js';
import { checkPendingNotifications } from './utils/notification-backup.js';

console.log('🔍 Checking for failed booking notifications...\n');

// Check backup notifications
const pendingNotifications = await checkPendingNotifications();

if (pendingNotifications.length === 0) {
  console.log('✅ No failed notifications found in backup system');
} else {
  console.log(`⚠️ Found ${pendingNotifications.length} failed notification(s):\n`);
  
  pendingNotifications.forEach((notification, index) => {
    const details = notification.appointmentDetails;
    console.log(`📌 Booking #${index + 1}:`);
    console.log(`   Customer: ${details.customerName}`);
    console.log(`   Phone: ${details.customerPhone}`);
    console.log(`   Email: ${details.customerEmail || 'Not provided'}`);
    console.log(`   Service: ${details.serviceName}`);
    console.log(`   Date/Time: ${details.appointmentDate} at ${details.appointmentTime}`);
    console.log(`   Total: £${details.servicePrice.toFixed(2)} (£${details.depositPaid.toFixed(2)} deposit paid)`);
    console.log(`   Failed at: ${new Date(notification.timestamp).toLocaleString('en-GB')}`);
    console.log(`   Error: ${notification.error}`);
    console.log('   ---');
  });
  
  console.log('\n🚨 ACTION REQUIRED: Contact these customers immediately!\n');
}

// Run webhook monitor to send alert email if needed
console.log('\n📧 Attempting to send alert email if failures found...');
await monitorWebhookFailures();

console.log('\n✅ Check complete');
process.exit(0);