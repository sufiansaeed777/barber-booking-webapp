// backend/models/Service.js
import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required.'], // Added error message
    trim: true // Remove leading/trailing whitespace
  },
  duration: {
    type: Number,
    required: [true, 'Service duration (in minutes) is required.'],
    min: [5, 'Duration must be at least 5 minutes.'] // Example validation
    // Represents duration in minutes
  },
  price: {
    type: Number,
    required: [true, 'Service price is required.'],
    min: [0, 'Price cannot be negative.'] // Example validation
  },
  // Optional description field for additional service details
  description: {
    type: String,
    trim: true
  },
}, {
  // Adds createdAt and updatedAt fields automatically
  timestamps: true
});

// Create and export the Service model based on the schema
// Mongoose will automatically look for the plural, lowercased version of this model name ('services') in the DB collection
const Service = mongoose.model('Service', serviceSchema);

export default Service;