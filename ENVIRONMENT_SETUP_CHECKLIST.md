# Environment Variables Setup Checklist

## ✅ What's Already Set Up

### Backend (.env)
- [x] MongoDB URI: `mongodb://127.0.0.1:27017/barber`
- [x] Port: `5002`
- [x] Business Email: `Anrobel32@gmail.com`
- [x] Stripe Test Secret Key (placeholder added)

### Frontend (.env)
- [x] Stripe Test Publishable Key (placeholder added)

## ❌ Still Need to Configure

### 1. **Stripe Configuration**
- [ ] Go to https://dashboard.stripe.com/register (create account if needed)
- [ ] Navigate to Developers > API keys
- [ ] Replace the placeholder keys in both .env files:
  - Backend: `STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_KEY`
  - Frontend: `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_ACTUAL_KEY`
- [ ] Set up webhook endpoint and get `STRIPE_WEBHOOK_SECRET`

### 2. **Email Configuration (Gmail)**
- [ ] Enable 2-Factor Authentication on your Gmail account
- [ ] Go to https://myaccount.google.com/apppasswords
- [ ] Generate an app password for "Mail"
- [ ] Update in backend/.env:
  ```
  EMAIL_USER=your-email@gmail.com
  EMAIL_PASS=your-16-character-app-password
  EMAIL_FROM=your-email@gmail.com
  ```

### 3. **PayPal Configuration (Optional)**
- [ ] Go to https://developer.paypal.com/
- [ ] Create a sandbox account
- [ ] Create a REST API app
- [ ] Get Client ID and Secret
- [ ] Update in backend/.env:
  ```
  PAYPAL_CLIENT_ID=YOUR_SANDBOX_CLIENT_ID
  PAYPAL_CLIENT_SECRET=YOUR_SANDBOX_CLIENT_SECRET
  ```

## Quick Test Commands

1. **Test Backend Connection:**
   ```bash
   cd backend
   npm run dev
   # Should see: "API ➜ http://localhost:5002"
   ```

2. **Test Frontend:**
   ```bash
   cd client
   npm run dev
   # Visit http://localhost:5173
   ```

3. **Test Email (after configuring):**
   - Submit the contact form on the website
   - Check if email arrives at Anrobel32@gmail.com

## Important Notes

- The Stripe keys I added are placeholders - you MUST replace them with your actual test keys
- Email won't work until you set up Gmail app password
- PayPal is optional for initial testing - you can use Stripe only
- All keys shown are for TEST/SANDBOX mode - never commit real production keys