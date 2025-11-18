import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Appointment from './models/Appointment.js';
import Service from './models/Service.js';

// Load environment variables
dotenv.config();

async function checkAppointments() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/barber-booking');
    console.log('Connected to MongoDB');
    
    // Get all appointments
    const allAppointments = await Appointment.find({})
      .populate('serviceId')
      .populate('addOns')
      .sort({ date: -1, startTime: -1 });
    
    console.log(`\nTotal appointments: ${allAppointments.length}`);
    
    // Get paid appointments
    const paidAppointments = allAppointments.filter(apt => apt.paymentStatus === 'completed');
    console.log(`Paid appointments: ${paidAppointments.length}`);
    
    // Show paid appointments details
    if (paidAppointments.length > 0) {
      console.log('\n=== PAID APPOINTMENTS ===');
      paidAppointments.forEach((apt, index) => {
        console.log(`\n${index + 1}. ${apt.customerName}`);
        console.log(`   Phone: ${apt.customerPhone}`);
        console.log(`   Email: ${apt.email || 'Not provided'}`);
        console.log(`   Service: ${apt.serviceId ? apt.serviceId.name : 'N/A'}`);
        console.log(`   Date: ${apt.date}`);
        console.log(`   Time: ${apt.startTime} - ${apt.endTime}`);
        console.log(`   Payment Status: ${apt.paymentStatus}`);
        console.log(`   Payment Method: ${apt.paymentMethod || 'N/A'}`);
        console.log(`   Created: ${new Date(apt.createdAt).toLocaleString()}`);
      });
    }
    
    // Show pending appointments
    const pendingAppointments = allAppointments.filter(apt => apt.paymentStatus === 'pending');
    if (pendingAppointments.length > 0) {
      console.log('\n\n=== PENDING APPOINTMENTS ===');
      pendingAppointments.forEach((apt, index) => {
        console.log(`\n${index + 1}. ${apt.customerName}`);
        console.log(`   Phone: ${apt.customerPhone}`);
        console.log(`   Service: ${apt.serviceId ? apt.serviceId.name : 'N/A'}`);
        console.log(`   Date: ${apt.date}`);
        console.log(`   Time: ${apt.startTime}`);
        console.log(`   Payment Status: ${apt.paymentStatus}`);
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
checkAppointments();