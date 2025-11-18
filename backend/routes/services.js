// backend/routes/services.js
import express from 'express';
import Service from '../models/Service.js'; // Adjust path as needed based on your structure

const router = express.Router();

// --- GET all services ---
// Handles GET requests to /api/services/
router.get('/', async (req, res) => {
  try {
    // Find all documents in the Service collection
    // Don't sort - maintain insertion order
    const services = await Service.find({});

    console.log(`Found ${services.length} services.`); // Log how many were found
    res.json(services); // Send the array of services as JSON response

  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({
        message: 'Failed to fetch services from database.',
        error: error.message // Send back error message
    });
  }
});

// --- Optional: Add a route to get a SINGLE service by ID later ---
// router.get('/:id', async (req, res) => { /* ... */ });

// --- Optional: Add a route to CREATE a service later (for admin?) ---
// router.post('/', async (req, res) => { /* ... */ });

export default router;