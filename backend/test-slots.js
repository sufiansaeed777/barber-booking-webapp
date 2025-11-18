import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/barber';

// Test the available slots endpoint
async function testSlots() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Get a real service ID from the database
    const Service = (await import('./models/Service.js')).default;
    const firstService = await Service.findOne();
    
    if (!firstService) {
      console.log('No services found in database!');
      process.exit(1);
    }
    
    console.log(`\nTesting with service: ${firstService.name} (ID: ${firstService._id})`);
    
    // Import the appointments router
    const Appointment = (await import('./models/Appointment.js')).default;
    
    // Check existing appointments for today
    const today = new Date().toISOString().split('T')[0];
    const appointments = await Appointment.find({ date: today });
    console.log(`\nExisting appointments for ${today}: ${appointments.length}`);
    
    // Test the logic for available slots
    const businessStart = 9;
    const businessEnd = 18;
    const slotInterval = 30;
    
    const availableSlots = [];
    for (let hour = businessStart; hour < businessEnd; hour++) {
      for (let minute = 0; minute < 60; minute += slotInterval) {
        const slotTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        
        let isAvailable = true;
        for (const appointment of appointments) {
          if (appointment.startTime === slotTime) {
            isAvailable = false;
            break;
          }
        }
        
        if (isAvailable) {
          availableSlots.push(slotTime);
        }
      }
    }
    
    console.log(`\nAvailable slots: ${availableSlots.length}`);
    console.log('Slots:', availableSlots.join(', '));
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testSlots();