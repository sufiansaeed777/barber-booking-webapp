// backend/models/Appointment.js
import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required.'],
    trim: true,
  },
  customerPhone: {
    type: String,
    required: [true, 'Customer phone number is required.'],
    trim: true,
    // Add basic validation later if needed e.g. match: /regex/
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId, // Stores the ID of the booked service
    ref: 'Service', // Creates a reference to the 'Service' model
    required: [true, 'Service selection is required.'],
  },
  date: {
    type: String, // Store as 'YYYY-MM-DD' string for easier indexing/querying
    required: [true, 'Appointment date is required.'],
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'] // Basic format validation
  },
  startTime: {
    type: String, // Store as 'HH:MM' (24-hour) string
    required: [true, 'Appointment start time is required.'],
    match: [/^\d{2}:\d{2}$/, 'Time must be in HH:MM format.'] // Basic format validation
  },
  endTime: {
    type: String, // Store as 'HH:MM' (24-hour) string
    required: [true, 'Appointment end time is required.'],
    match: [/^\d{2}:\d{2}$/, 'Time must be in HH:MM format.'] // Basic format validation
  },
  // Payment fields
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['stripe', 'cash'],
    required: false
  },
  paymentIntentId: {
    type: String,
    required: false
  },
  // Contact fields
  email: {
    type: String,
    trim: true,
    lowercase: true,
    required: false
  },
  notes: {
    type: String,
    trim: true,
    required: false
  },
  // Fade style selection for haircut services
  fadeStyle: {
    type: String,
    enum: ['taper-fade', 'burst-fade-mohawk', 'skin-fade', 'none'],
    required: false
  },
  // Add-on services
  addOns: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service'
  }]
}, {
  // Adds createdAt and updatedAt fields automatically
  timestamps: true
});

// --- IMPORTANT: Prevent Double Booking ---
// Create a unique compound index on the date and startTime fields.
// This tells MongoDB that no two appointments can have the SAME date AND startTime.
// Trying to create a duplicate will result in a database error (code 11000).
appointmentSchema.index({ date: 1, startTime: 1 }, { unique: true });

// Create and export the Appointment model
// Mongoose will look for the 'appointments' collection
const Appointment = mongoose.model('Appointment', appointmentSchema);

export default Appointment;