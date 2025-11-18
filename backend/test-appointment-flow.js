import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/barber-booking')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Test the appointment creation flow
async function testAppointmentFlow() {
  try {
    // 1. Create an appointment with mock service
    console.log('\n1. Creating appointment with mock service...');
    const appointmentResponse = await fetch('http://localhost:5002/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'John Doe',
        customerPhone: '+44 7123 456789',
        email: 'john.doe@example.com',
        serviceId: 's1', // Mock service ID
        date: '2025-07-05',
        startTime: '14:00',
        notes: 'Test appointment',
        fadeStyle: 'taper-fade'
      })
    });

    const appointment = await appointmentResponse.json();
    console.log('Appointment created:', {
      id: appointment._id,
      customerName: appointment.customerName,
      serviceName: appointment.serviceId?.name || 'Unknown',
      servicePrice: appointment.serviceId?.price || 0
    });

    // 2. Create checkout session
    console.log('\n2. Creating Stripe checkout session...');
    const checkoutResponse = await fetch('http://localhost:5002/api/payments/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appointmentId: appointment._id
      })
    });

    if (!checkoutResponse.ok) {
      const error = await checkoutResponse.json();
      console.error('Checkout error:', error);
      return;
    }

    const checkoutData = await checkoutResponse.json();
    console.log('Checkout session created:', {
      sessionId: checkoutData.sessionId,
      url: checkoutData.url
    });

    // 3. Verify the session metadata
    console.log('\n3. Verifying session metadata...');
    const verifyResponse = await fetch(`http://localhost:5002/api/payments/verify-session/${checkoutData.sessionId}`);
    const verifyData = await verifyResponse.json();
    console.log('Session verification result:', verifyData);

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('\nMongoDB connection closed');
  }
}

// Run the test
testAppointmentFlow();