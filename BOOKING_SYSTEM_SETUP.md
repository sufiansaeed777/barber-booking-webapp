# Barber Booking System Setup Guide

## What's Been Implemented

### Frontend Features
1. **Service Selection** - Fetches services from API with fallback to mock data
2. **Booking Form** with:
   - Customer details (name, phone, email)
   - Date selection (excludes Sundays)
   - Available time slot fetching
   - Form validation
   - Payment method selection (Stripe/PayPal)
3. **Contact Form** - Sends inquiries to business email
4. **Smooth scrolling** - "Book appointment" buttons scroll to services

### Backend Features
1. **Appointment Management**
   - Create appointments
   - Check availability
   - Get available time slots
   - Prevent double bookings
2. **Payment Integration**
   - Stripe payment intents
   - PayPal order creation
   - Webhook handling
3. **Email Notifications**
   - Payment confirmations to Anrobel32@gmail.com
   - Customer inquiries to Anrobel32@gmail.com
   - Optional customer confirmations

## Setup Instructions

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install stripe nodemailer
```

**Frontend:**
```bash
cd client
npm install @stripe/stripe-js
```

### 2. Configure Environment Variables

**Backend (.env):**
```env
# Copy from .env.example and fill in:
MONGODB_URI=mongodb://127.0.0.1:27017/barber
PORT=5002

# Stripe Test Keys
STRIPE_SECRET_KEY=sk_test_YOUR_KEY
STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET

# PayPal Sandbox
PAYPAL_CLIENT_ID=YOUR_CLIENT_ID
PAYPAL_CLIENT_SECRET=YOUR_SECRET
PAYPAL_MODE=sandbox

# Email (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
BUSINESS_EMAIL=Anrobel32@gmail.com
```

**Frontend (.env):**
```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_KEY
```

### 3. Getting API Keys

#### Stripe (Test Mode)
1. Go to https://dashboard.stripe.com/register
2. Navigate to Developers > API keys
3. Copy test keys (starts with `sk_test_` and `pk_test_`)

#### PayPal (Sandbox)
1. Go to https://developer.paypal.com/
2. Create sandbox app
3. Get Client ID and Secret

#### Gmail App Password
1. Enable 2FA on your Google account
2. Go to https://myaccount.google.com/apppasswords
3. Create app password for "Mail"

### 4. Database Setup

Make sure MongoDB is running:
```bash
# Add initial services (optional)
mongosh
use barber
db.services.insertMany([
  { name: "Adult Full Package", duration: 30, price: 27 },
  { name: "Buzz Cut", duration: 25, price: 17 },
  { name: "Shape Up", duration: 15, price: 13 }
])
```

### 5. Testing the System

1. Start backend: `cd backend && npm run dev`
2. Start frontend: `cd client && npm run dev`
3. Visit http://localhost:5173
4. Click "Book Appointment" to test flow

## Production Deployment

1. Build frontend: `cd client && npm run build`
2. Upload to VPS: `rsync -avz dist/ user@server:/path/to/dist/`
3. Update nginx config if needed
4. Set production environment variables
5. Use PM2 for backend: `pm2 start backend/index.js`

## Email Notifications

When a payment is completed or inquiry is submitted, an email is sent to **Anrobel32@gmail.com** with:
- Customer details
- Service/appointment info
- Payment method and status
- Contact information

## Important Notes

- Currently using TEST keys - switch to live keys for production
- Email requires app-specific password, not regular password
- Appointments prevent double-booking automatically
- Services fall back to mock data if API fails