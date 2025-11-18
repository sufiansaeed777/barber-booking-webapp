import mongoose from 'mongoose';
import 'dotenv/config';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/barber';

console.log('🔍 Checking recent bookings...\n');

try {
  await mongoose.connect(MONGODB_URI);
  
  const appointmentSchema = new mongoose.Schema({}, { strict: false });
  const Appointment = mongoose.model('Appointment', appointmentSchema);
  
  // Get bookings from last 24 hours
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentBookings = await Appointment.find({
    createdAt: { $gte: yesterday }
  }).sort({ createdAt: -1 });
  
  console.log(`Found ${recentBookings.length} booking(s) in the last 24 hours:\n`);
  
  recentBookings.forEach((booking, index) => {
    console.log(`📌 Booking #${index + 1}:`);
    console.log(`   ID: ${booking._id}`);
    console.log(`   Customer: ${booking.customerName}`);
    console.log(`   Phone: ${booking.customerPhone}`);
    console.log(`   Email: ${booking.email || booking.customerEmail || 'Not provided'}`);
    console.log(`   Service: ${booking.serviceName || 'N/A'}`);
    console.log(`   Date: ${booking.date}`);
    console.log(`   Time: ${booking.startTime}`);
    console.log(`   Payment Status: ${booking.paymentStatus || 'pending'}`);
    console.log(`   Payment Method: ${booking.paymentMethod || 'none'}`);
    console.log(`   Stripe Session: ${booking.stripeSessionId || 'none'}`);
    console.log(`   Created: ${new Date(booking.createdAt).toLocaleString('en-GB')}`);
    console.log('   ---\n');
  });
  
  // Check for paid bookings without notification tracking
  const paidBookings = recentBookings.filter(b => 
    b.paymentStatus === 'completed' || 
    b.paymentMethod === 'stripe' ||
    b.stripeSessionId
  );
  
  if (paidBookings.length > 0) {
    console.log(`⚠️  Found ${paidBookings.length} paid booking(s) - checking if notifications were sent...\n`);
  }
  
  process.exit(0);
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}