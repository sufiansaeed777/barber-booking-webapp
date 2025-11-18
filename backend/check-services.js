import mongoose from 'mongoose';
import Service from './models/Service.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/barber';

async function checkServices() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // List all services
    const allServices = await Service.find();
    console.log(`\nTotal services in database: ${allServices.length}`);
    console.log('\nServices:');
    allServices.forEach(service => {
      console.log(`- ID: ${service._id}`);
      console.log(`  Name: ${service.name}`);
      console.log(`  Price: £${service.price}`);
      console.log(`  Duration: ${service.duration} mins`);
      console.log('');
    });
    
    if (allServices.length === 0) {
      console.log('\n⚠️  NO SERVICES FOUND IN DATABASE!');
      console.log('Run: node seed-services.js to populate services');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkServices();