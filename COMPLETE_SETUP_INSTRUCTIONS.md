# Complete Setup Instructions - Barber Booking System

## 🎯 What You Need to Do

### 1. Install PayPal SDK
```bash
cd client
npm install @paypal/paypal-js
```

### 2. Set Up PayPal Developer Account
1. **Go to** https://developer.paypal.com/
2. **Log in** with your PayPal account
3. **Navigate to** Apps & Credentials
4. **Make sure** you're in Sandbox mode
5. **Create App**:
   - Name: `Uzzi Clips Booking`
   - Type: Merchant
6. **Copy your credentials**:
   - Client ID
   - Secret

### 3. Update Environment Variables

#### Backend (.env)
Replace these with your actual values:
```env
# PayPal - From developer.paypal.com
PAYPAL_CLIENT_ID=AV3w9... (your actual Client ID)
PAYPAL_CLIENT_SECRET=ELtNf8... (your actual Secret)

# Email - From Google App Passwords
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx (16-character app password)
EMAIL_FROM=your-email@gmail.com

# Stripe - From dashboard.stripe.com
STRIPE_SECRET_KEY=sk_test_... (your actual test key)
STRIPE_WEBHOOK_SECRET=whsec_... (after setting up webhook)
```

#### Frontend (.env)
```env
# PayPal
VITE_PAYPAL_CLIENT_ID=AV3w9... (same Client ID as backend)

# Stripe
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_... (your actual test key)
```

### 4. Gmail Setup for Email Notifications
1. **Enable 2FA** on your Gmail account
2. **Go to** https://myaccount.google.com/apppasswords
3. **Generate** app password for "Mail"
4. **Copy** the 16-character password (spaces included)
5. **Update** EMAIL_PASS in backend/.env

### 5. Stripe Setup
1. **Go to** https://dashboard.stripe.com/test/apikeys
2. **Copy** your test keys
3. **Update** both .env files with real keys

### 6. Test the System

#### Start the servers:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

#### Test booking flow:
1. Visit http://localhost:5173
2. Click "Book Your Appointment"
3. Select a service
4. Fill in the form
5. Choose payment method
6. Complete test payment

#### Test payments:
- **Stripe**: Use test card `4242 4242 4242 4242`
- **PayPal**: Use sandbox buyer account from developer dashboard

### 7. Verify Email Notifications
After a successful payment or contact form submission:
- Check Anrobel32@gmail.com for notification emails
- If not received, check your email configuration

## 🚀 Deployment Checklist

- [ ] All environment variables set correctly
- [ ] PayPal SDK installed (`@paypal/paypal-js`)
- [ ] Test payment successful with both Stripe and PayPal
- [ ] Email notifications working
- [ ] Build frontend: `npm run build`
- [ ] Deploy to VPS: `rsync -avz dist/ user@server:/path/`

## 🔒 Security Reminders

1. **Never commit** .env files to Git
2. **Use test keys** until ready for production
3. **Validate payments** on server side
4. **Keep secrets** in environment variables only

## 📱 Test Credentials

### PayPal Sandbox
- Check your sandbox accounts at developer.paypal.com
- Use the buyer account for testing payments

### Stripe Test Cards
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Any future date for expiry
- Any 3 digits for CVC

## ❓ Troubleshooting

**PayPal buttons not showing?**
- Check console for errors
- Verify Client ID is correct
- Make sure you're using Sandbox mode

**Emails not sending?**
- Verify Gmail app password (not regular password)
- Check EMAIL_USER matches the account that created app password
- Enable "Less secure app access" if needed

**Stripe not working?**
- Verify both publishable and secret keys
- Check if keys are for test mode
- Look for console errors

## 📞 Support
If payment notifications aren't reaching Anrobel32@gmail.com, check:
1. Email configuration in backend/.env
2. Server logs for email errors
3. Spam folder