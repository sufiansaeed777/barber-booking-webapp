import mongoose from 'mongoose';
import 'dotenv/config';
import { sendAllNotifications } from './utils/notification-manager.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/barber';

console.log('🚨 Sending notification for missed booking...\n');

const bookingId = process.argv[2];
if (!bookingId) {
  console.error('❌ Usage: node send-missed-notification.js <booking-id>');
  process.exit(1);
}

try {
  await mongoose.connect(MONGODB_URI);
  
  const appointmentSchema = new mongoose.Schema({}, { strict: false });
  const Appointment = mongoose.model('Appointment', appointmentSchema);
  
  const booking = await Appointment.findById(bookingId);
  
  if (!booking) {
    console.error('❌ Booking not found');
    process.exit(1);
  }
  
  console.log('📌 Found booking:');
  console.log(`   Customer: ${booking.customerName}`);
  console.log(`   Phone: ${booking.customerPhone}`);
  console.log(`   Date: ${booking.date}`);
  console.log(`   Time: ${booking.startTime}`);
  
  // Prepare notification details
  const appointmentDetails = {
    customerName: booking.customerName,
    customerEmail: booking.email || booking.customerEmail,
    customerPhone: booking.customerPhone,
    serviceName: booking.serviceName || 'Barber Service',
    servicePrice: booking.totalPrice || 27,
    appointmentDate: booking.date,
    appointmentTime: booking.startTime,
    paymentMethod: 'Stripe (Card Payment)',
    fadeStyle: booking.fadeStyle || 'none',
    depositPaid: 10,
    remainingBalance: (booking.totalPrice || 27) - 10
  };
  
  console.log('\n📧 Sending notifications...');
  
  const results = await sendAllNotifications(appointmentDetails, `manual-${bookingId}`);
  
  if (results.anySuccessful) {
    console.log('\n✅ Notification sent successfully!');
  } else {
    console.log('\n❌ All notifications failed!');
  }
  
  process.exit(0);
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}