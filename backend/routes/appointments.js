import express from 'express';
import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import Service from '../models/Service.js';
import dayjs from 'dayjs';

const router = express.Router();

// Get all appointments (admin view)
router.get('/appointments/admin/all', async (req, res) => {
  try {
    const appointments = await Appointment.find({})
      .populate('serviceId')
      .populate('addOns')
      .sort({ date: -1, startTime: -1 });
    
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all appointments with completed payments (admin view)
router.get('/appointments/admin/paid', async (req, res) => {
  try {
    const appointments = await Appointment.find({ 
      paymentStatus: 'completed' 
    })
      .populate('serviceId')
      .populate('addOns')
      .sort({ date: -1, startTime: -1 });
    
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all appointments for a specific date
router.get('/appointments/date/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const appointments = await Appointment.find({
      date: date
    }).populate('serviceId').populate('addOns');
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check availability for a specific date and time
router.post('/appointments/check-availability', async (req, res) => {
  try {
    const { date, startTime, serviceId } = req.body;
    
    // Check if time falls during break (1 PM to 1:30 PM)
    const hour = parseInt(startTime.split(':')[0]);
    const minute = parseInt(startTime.split(':')[1]);
    if (hour === 13 && minute < 30) {
      return res.json({ available: false, reason: 'Break time - no appointments available between 1:00 PM and 1:30 PM' });
    }
    
    // Get service
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    
    // Calculate end time based on service duration
    const startDateTime = dayjs(`${date} ${startTime}`);
    const endDateTime = startDateTime.add(service.duration, 'minute');
    
    // Check for overlapping appointments
    const endTime = endDateTime.format('HH:mm');
    const overlappingAppointments = await Appointment.find({
      date: date,
      $and: [
        // Exclude appointments that end before or at our start time
        { endTime: { $gt: startTime } },
        // Exclude appointments that start after or at our end time
        { startTime: { $lt: endTime } }
      ]
    });
    
    const isAvailable = overlappingAppointments.length === 0;
    res.json({ available: isAvailable });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new appointment
router.post('/appointments', async (req, res) => {
  try {
    const { customerName, customerPhone, email, serviceId, date, startTime, notes, fadeStyle, addOns } = req.body;
    
    // Validate required fields
    if (!customerName || !customerPhone || !serviceId || !date || !startTime) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // Check if appointment time falls during break (1 PM to 1:30 PM)
    const appointmentHour = parseInt(startTime.split(':')[0]);
    const appointmentMinute = parseInt(startTime.split(':')[1]);
    if (appointmentHour === 13 && appointmentMinute < 30) {
      return res.status(400).json({ message: 'Cannot book appointments during break time (1:00 PM - 1:30 PM)' });
    }
    
    // Get service to calculate end time
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    
    // Calculate end time
    const startDateTime = dayjs(`${date} ${startTime}`);
    const endDateTime = startDateTime.add(service.duration, 'minute');
    const endTime = endDateTime.format('HH:mm');
    
    // Check availability before creating
    const overlappingAppointments = await Appointment.find({
      date: date,
      $and: [
        // Exclude appointments that end before or at our start time
        { endTime: { $gt: startTime } },
        // Exclude appointments that start after or at our end time
        { startTime: { $lt: endTime } }
      ]
    });
    
    if (overlappingAppointments.length > 0) {
      return res.status(409).json({ message: 'Time slot is already booked' });
    }
    
    // Create appointment
    const appointmentData = {
      customerName,
      customerPhone,
      email,
      serviceId,
      date,
      startTime,
      endTime,
      notes
    };
    
    // Only add fadeStyle if it's not empty
    if (fadeStyle && fadeStyle !== '') {
      appointmentData.fadeStyle = fadeStyle;
    }
    
    // Add addOns if provided
    if (addOns && addOns.length > 0) {
      appointmentData.addOns = addOns;
    }
    
    const appointment = new Appointment(appointmentData);
    const savedAppointment = await appointment.save();
    const populatedAppointment = await Appointment.findById(savedAppointment._id).populate('serviceId').populate('addOns');
    
    // Log successful appointment creation
    console.log('✅ New appointment created:', {
      id: savedAppointment._id,
      customerName: savedAppointment.customerName,
      date: savedAppointment.date,
      time: `${savedAppointment.startTime} - ${savedAppointment.endTime}`,
      service: service.name,
      timestamp: new Date().toISOString()
    });
    
    res.status(201).json(populatedAppointment);
  } catch (error) {
    if (error.code === 11000) {
      res.status(409).json({ message: 'This time slot is already booked' });
    } else {
      res.status(500).json({ message: error.message });
    }
  }
});

// Get available time slots for a specific date and service
router.get('/appointments/available-slots/:date/:serviceId', async (req, res) => {
  try {
    const { date, serviceId } = req.params;
    
    console.log('Fetching slots for date:', date, 'serviceId:', serviceId);
    
    // Get service to know duration
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    
    // Define business hours (9 AM to 6 PM)
    const businessStart = 9; // 9 AM
    const businessEnd = 18; // 6 PM
    const slotInterval = 30; // 30 minute slots
    
    // Define break time (1 PM to 1:30 PM)
    const breakStart = 13; // 1 PM
    const breakEnd = 13.5; // 1:30 PM
    
    // Get all appointments for the date
    const appointments = await Appointment.find({ date });
    console.log('Existing appointments:', appointments.length);
    
    // Generate all possible time slots
    const availableSlots = [];
    for (let hour = businessStart; hour < businessEnd; hour++) {
      for (let minute = 0; minute < 60; minute += slotInterval) {
        const slotTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        
        // Calculate end time for this potential appointment
        const startDateTime = dayjs(`${date} ${slotTime}`);
        const endDateTime = startDateTime.add(service.duration, 'minute');
        const endTime = endDateTime.format('HH:mm');
        
        // Check if slot would go past business hours
        if (endDateTime.hour() >= businessEnd || (endDateTime.hour() === businessEnd && endDateTime.minute() > 0)) {
          continue; // Skip this slot as it would extend past closing time
        }
        
        // Check if slot falls during break time (1 PM to 1:30 PM)
        const slotHour = parseInt(slotTime.split(':')[0]);
        const slotMinute = parseInt(slotTime.split(':')[1]);
        const slotTimeInMinutes = slotHour * 60 + slotMinute;
        const breakStartMinutes = 13 * 60; // 1:00 PM
        const breakEndMinutes = 13 * 60 + 30; // 1:30 PM
        const endTimeInMinutes = endDateTime.hour() * 60 + endDateTime.minute();
        
        const slotStartsInBreak = slotTimeInMinutes >= breakStartMinutes && slotTimeInMinutes < breakEndMinutes;
        const slotEndsInBreak = endTimeInMinutes > breakStartMinutes && endTimeInMinutes <= breakEndMinutes;
        
        if (slotStartsInBreak || slotEndsInBreak) {
          continue; // Skip slots during break time
        }
        
        // Check if this slot overlaps with any existing appointments
        let isAvailable = true;
        for (const appointment of appointments) {
          // Check for overlap: new appointment would overlap if:
          // 1. It starts before existing ends AND
          // 2. It ends after existing starts
          if (slotTime < appointment.endTime && endTime > appointment.startTime) {
            isAvailable = false;
            break;
          }
        }
        
        if (isAvailable) {
          availableSlots.push(slotTime);
        }
      }
    }
    
    console.log('Available slots:', availableSlots.length);
    res.json({ availableSlots });
  } catch (error) {
    console.error('Error in available-slots:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;