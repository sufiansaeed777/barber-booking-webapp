import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = `http://localhost:${process.env.PORT || 5002}/api`;

async function testBreakTime() {
  console.log('🧪 Testing Break Time Implementation (1 PM - 1:30 PM)\n');
  
  try {
    // Get a service ID (using the first service)
    const servicesResponse = await axios.get(`${API_URL}/services`);
    const service = servicesResponse.data[0];
    console.log(`Using service: ${service.name}\n`);
    
    // Test date (today)
    const testDate = new Date().toISOString().split('T')[0];
    
    // Test 1: Get available slots
    console.log('📅 Testing available slots for', testDate);
    const slotsResponse = await axios.get(`${API_URL}/appointments/available-slots/${testDate}/${service._id}`);
    const slots = slotsResponse.data.availableSlots;
    
    console.log('Available time slots:');
    slots.forEach(slot => console.log(`  - ${slot}`));
    
    // Check that break time slots are not included
    const breakTimeSlots = ['13:00'];
    const hasBreakSlots = breakTimeSlots.some(slot => slots.includes(slot));
    
    if (hasBreakSlots) {
      console.log('\n❌ ERROR: Break time slots (1 PM - 1:30 PM) are still available!');
    } else {
      console.log('\n✅ SUCCESS: Break time slots (1 PM - 1:30 PM) are correctly excluded');
    }
    
    // Test 2: Try to check availability during break
    console.log('\n🔍 Testing availability check during break time...');
    try {
      const availabilityResponse = await axios.post(`${API_URL}/appointments/check-availability`, {
        date: testDate,
        startTime: '13:00',
        serviceId: service._id
      });
      
      if (availabilityResponse.data.available) {
        console.log('❌ ERROR: 1:00 PM slot shows as available');
      } else {
        console.log('✅ SUCCESS: 1:00 PM slot correctly shows as unavailable');
        if (availabilityResponse.data.reason) {
          console.log('   Reason:', availabilityResponse.data.reason);
        }
      }
    } catch (error) {
      console.log('✅ Availability check correctly rejected break time');
    }
    
    // Test 3: Try to create appointment during break
    console.log('\n📝 Testing appointment creation during break time...');
    try {
      const appointmentResponse = await axios.post(`${API_URL}/appointments`, {
        customerName: 'Test Customer',
        customerPhone: '+44 7000 000000',
        email: 'test@example.com',
        serviceId: service._id,
        date: testDate,
        startTime: '13:00',
        notes: 'Test appointment during break'
      });
      
      console.log('❌ ERROR: Appointment was created during break time!');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ SUCCESS: Appointment creation correctly blocked during break time');
        console.log('   Message:', error.response.data.message);
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }
    
    // Show slots around break time
    console.log('\n⏰ Slots around break time:');
    const aroundBreak = slots.filter(slot => {
      const hour = parseInt(slot.split(':')[0]);
      return hour >= 11 && hour <= 15;
    });
    aroundBreak.forEach(slot => console.log(`  - ${slot}`));
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

console.log('Starting break time tests...\n');
console.log('Make sure the backend server is running on port', process.env.PORT || 5002);
console.log('================================================\n');

testBreakTime();