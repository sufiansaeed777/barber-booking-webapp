import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Appointment from './models/Appointment.js';
import Service from './models/Service.js';

// Load environment variables
dotenv.config();

async function checkRecentPayments() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/barber-booking');
    console.log('Connected to MongoDB');
    
    // Get appointments from the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentAppointments = await Appointment.find({
      createdAt: { $gte: sevenDaysAgo }
    })
      .populate('serviceId')
      .populate('addOns')
      .sort({ createdAt: -1 });
    
    console.log(`\nAppointments from last 7 days: ${recentAppointments.length}`);
    
    // Filter by payment status
    const completedPayments = recentAppointments.filter(apt => apt.paymentStatus === 'completed');
    const pendingPayments = recentAppointments.filter(apt => apt.paymentStatus === 'pending');
    
    console.log(`Completed payments: ${completedPayments.length}`);
    console.log(`Pending payments: ${pendingPayments.length}`);
    
    if (completedPayments.length > 0) {
      console.log('\n=== RECENT COMPLETED PAYMENTS ===');
      completedPayments.forEach((apt, index) => {
        console.log(`\n${index + 1}. ${apt.customerName}`);
        console.log(`   Phone: ${apt.customerPhone}`);
        console.log(`   Email: ${apt.email || 'Not provided'}`);
        console.log(`   Service: ${apt.serviceId ? apt.serviceId.name : 'N/A'}`);
        console.log(`   Date: ${apt.date}`);
        console.log(`   Time: ${apt.startTime} - ${apt.endTime}`);
        console.log(`   Payment Status: ${apt.paymentStatus}`);
        console.log(`   Payment Method: ${apt.paymentMethod || 'N/A'}`);
        console.log(`   Payment Intent ID: ${apt.paymentIntentId || 'N/A'}`);
        console.log(`   Created: ${apt.createdAt.toLocaleString()}`);
        console.log(`   Updated: ${apt.updatedAt.toLocaleString()}`);
      });
    } else {
      console.log('\nNo completed payments found in the last 7 days.');
    }
    
    // Check for appointments with payment intent IDs but pending status
    const inconsistentAppointments = recentAppointments.filter(
      apt => apt.paymentIntentId && apt.paymentStatus === 'pending'
    );
    
    if (inconsistentAppointments.length > 0) {
      console.log('\n⚠️  WARNING: Found appointments with payment intent IDs but pending status:');
      inconsistentAppointments.forEach((apt, index) => {
        console.log(`\n${index + 1}. ${apt.customerName}`);
        console.log(`   Payment Intent ID: ${apt.paymentIntentId}`);
        console.log(`   Status: ${apt.paymentStatus}`);
        console.log(`   Created: ${apt.createdAt.toLocaleString()}`);
      });
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

// Run the check
checkRecentPayments();