# Twilio SMS Setup Guide

## Setting up SMS notifications for your barber booking system

### 1. Create a Twilio Account
1. Go to https://www.twilio.com
2. Sign up for a free account (you get $15 free credit)
3. Verify your email and phone number

### 2. Get Your Twilio Credentials
1. Go to your Twilio Console: https://console.twilio.com
2. Find your Account SID and Auth Token on the dashboard
3. Copy these values

### 3. Get a Twilio Phone Number
1. In the Twilio Console, go to Phone Numbers > Manage > Buy a number
2. Choose a UK phone number (starts with +44)
3. Purchase the number (costs about $1/month)
4. Copy the phone number

### 4. Update Your .env File
Add these lines to your backend/.env file:

```env
# Twilio SMS Configuration
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+447XXXXXXXXX
```

### 5. Test SMS Functionality
The system will now send SMS notifications when:
- A customer completes a booking (confirms appointment details)
- The business owner receives a new booking notification

### SMS Message Examples

**Customer SMS:**
```
Hi John! Your appointment at Uzzi Clips is confirmed:

📅 Mon 25 Jan at 14:30
✂️ Haircut & Beard (Mid Fade)
💷 Total: £27.00 (£10 deposit paid)

📍 Unit 5, 24 Queen St, Gravesend DA12 2EE
Please bring £17.00 cash for balance.
```

**Business Owner SMS:**
```
💰 NEW BOOKING!

Customer: John Smith
Phone: +447123456789
Service: Haircut & Beard
Date: Mon 25 Jan at 14:30
Total: £27.00
Deposit: £10 PAID ✅
```

### Troubleshooting
- Make sure phone numbers are in international format (e.g., +447123456789)
- Check Twilio logs at https://console.twilio.com/us1/monitor/logs/messages
- For testing, you can use Twilio's test credentials (see their docs)

### Important Notes
- SMS costs about £0.04 per message in the UK
- Free Twilio accounts can only send to verified phone numbers
- Upgrade to a paid account to send to any number
- Always test with your own phone number first!