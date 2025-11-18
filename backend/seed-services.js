import mongoose from 'mongoose';
import Service from './models/Service.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/barber';

const services = [
  { 
    name: 'Adult Full Package (Haircut inc. Beard)', 
    duration: 30, 
    price: 27,
    description: 'Incl. skin fades, taper fades, high tops etc.'
  },
  { 
    name: 'All Over inc. Beard', 
    duration: 25, 
    price: 17,
    description: 'Clean cut'
  },
  { 
    name: 'Full Shape Up inc. Beard', 
    duration: 15, 
    price: 14
  },
  { 
    name: 'Head Shape Up or Beard Only', 
    duration: 7, 
    price: 11
  },
  { 
    name: 'Kids Haircut', 
    duration: 30, 
    price: 18
  },
  { 
    name: 'Ladies Haircut', 
    duration: 45, 
    price: 24,
    description: 'From £24'
  },
  { 
    name: 'Ladies Pixie Cut', 
    duration: 50, 
    price: 35,
    description: '45-50min service'
  },
  { 
    name: 'Facial Moisturiser Steam', 
    duration: 10, 
    price: 3.50,
    description: 'Add-on service'
  },
  { 
    name: 'Hot Towel', 
    duration: 5, 
    price: 3.50,
    description: 'Add-on service'
  },
  { 
    name: 'Enhancement Fibres', 
    duration: 5, 
    price: 3.50,
    description: 'Add-on service'
  }
];

async function seedServices() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing services
    await Service.deleteMany({});
    console.log('Cleared existing services');
    
    // Insert new services
    const result = await Service.insertMany(services);
    console.log(`Inserted ${result.length} services`);
    
    // List all services
    const allServices = await Service.find();
    console.log('\nServices in database:');
    allServices.forEach(service => {
      console.log(`- ${service.name}: £${service.price} (${service.duration} mins)`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

seedServices();