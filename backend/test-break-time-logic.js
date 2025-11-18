import dayjs from 'dayjs';

console.log('🧪 Testing Break Time Logic (1 PM - 1:30 PM)\n');

// Simulate the time slot generation logic
const businessStart = 9; // 9 AM
const businessEnd = 18; // 6 PM
const slotInterval = 30; // 30 minute slots
const breakStart = 13; // 1 PM
const breakEnd = 13.5; // 1:30 PM

console.log('📅 Generating time slots for the day:\n');

const availableSlots = [];
for (let hour = businessStart; hour < businessEnd; hour++) {
  for (let minute = 0; minute < 60; minute += slotInterval) {
    const slotTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    
    // Simulate service duration of 30 minutes
    const startDateTime = dayjs(`2024-01-01 ${slotTime}`);
    const endDateTime = startDateTime.add(30, 'minute');
    
    // Check if slot would go past business hours
    if (endDateTime.hour() >= businessEnd || (endDateTime.hour() === businessEnd && endDateTime.minute() > 0)) {
      continue;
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
      console.log(`❌ Skipping ${slotTime} - Falls during break time`);
      continue;
    }
    
    availableSlots.push(slotTime);
  }
}

console.log('\n✅ Available time slots:');
availableSlots.forEach((slot, index) => {
  if (index % 4 === 0) process.stdout.write('\n  ');
  process.stdout.write(slot + '  ');
});

console.log('\n\n📊 Summary:');
console.log(`- Total available slots: ${availableSlots.length}`);
console.log(`- Morning slots (9 AM - 1 PM): ${availableSlots.filter(s => parseInt(s.split(':')[0]) < 13).length}`);
console.log(`- Afternoon slots (1:30 PM - 6 PM): ${availableSlots.filter(s => {
    const hour = parseInt(s.split(':')[0]);
    const minute = parseInt(s.split(':')[1]);
    return hour > 13 || (hour === 13 && minute >= 30);
  }).length}`);

// Check specific break time slots
const breakTimeSlots = ['13:00'];
const hasBreakSlots = breakTimeSlots.some(slot => availableSlots.includes(slot));

console.log('\n🔍 Break Time Validation:');
if (hasBreakSlots) {
  console.log('❌ ERROR: Break time slots are still available!');
} else {
  console.log('✅ SUCCESS: Break time slots (1:00 PM - 1:30 PM) are correctly excluded');
}

// Show slots around break time
console.log('\n⏰ Slots around break time:');
const aroundBreak = availableSlots.filter(slot => {
  const hour = parseInt(slot.split(':')[0]);
  return hour >= 11 && hour <= 15;
});
aroundBreak.forEach(slot => console.log(`  - ${slot}`));