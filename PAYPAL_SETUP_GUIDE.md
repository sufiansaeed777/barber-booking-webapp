# PayPal Integration Setup Guide

## Step 1: Create PayPal Developer Account

1. Go to https://developer.paypal.com/
2. Click "Log in" (use your regular PayPal account or create one)
3. You'll be redirected to the PayPal Developer Dashboard

## Step 2: Create Sandbox Accounts

1. In the dashboard, go to **Testing Tools > Sandbox Accounts**
2. You should see 2 default accounts:
   - **Business account** (merchant) - ends with `-facilitator@example.com`
   - **Personal account** (buyer) - ends with `-buyer@example.com`
3. Note down the email and password for both (you'll need them for testing)

## Step 3: Create REST API App

1. Go to **Apps & Credentials**
2. Make sure you're in **Sandbox** mode (toggle at top)
3. Click **Create App**
4. Fill in:
   - App Name: `Uzzi Clips Booking`
   - App Type: Select **Merchant**
   - Sandbox Business Account: Select your business sandbox account
5. Click **Create App**

## Step 4: Get Your Credentials

After creating the app, you'll see:
- **Client ID**: (looks like `AV3w9...`)
- **Secret**: Click "Show" to reveal (looks like `ELtNf8...`)

Copy these and update your `backend/.env`:
```env
PAYPAL_CLIENT_ID=YOUR_ACTUAL_CLIENT_ID
PAYPAL_CLIENT_SECRET=YOUR_ACTUAL_SECRET
PAYPAL_MODE=sandbox
```

## Step 5: Install PayPal SDK (Frontend)

```bash
cd client
npm install @paypal/paypal-js
```

## Step 6: Update Frontend Integration

Create a new file `client/src/components/PayPalButton.tsx`:
```tsx
import { PayPalScriptProvider, PayPalButtons } from "@paypal/paypal-js";

interface PayPalButtonProps {
  amount: number;
  appointmentId: string;
  onSuccess: () => void;
  onError: (error: any) => void;
}

export default function PayPalButton({ amount, appointmentId, onSuccess, onError }: PayPalButtonProps) {
  return (
    <PayPalScriptProvider options={{ 
      "client-id": "YOUR_PAYPAL_CLIENT_ID", // Use your actual Client ID
      currency: "GBP"
    }}>
      <PayPalButtons
        createOrder={async () => {
          try {
            const response = await fetch("/api/payments/paypal/create-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ appointmentId })
            });
            const order = await response.json();
            return order.id;
          } catch (err) {
            onError(err);
            throw err;
          }
        }}
        onApprove={async (data) => {
          try {
            const response = await fetch("/api/payments/paypal/capture-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.orderID,
                appointmentId
              })
            });
            const details = await response.json();
            onSuccess();
          } catch (err) {
            onError(err);
          }
        }}
        onError={onError}
      />
    </PayPalScriptProvider>
  );
}
```

## Step 7: Test the Integration

### Test Credentials:
Use these sandbox accounts to test payments:

**Buyer Account:**
- Email: `sb-buyer@example.com` (check your sandbox accounts for exact email)
- Password: (check in sandbox accounts)

**Seller Account:**
- This is automatic - payments go to your sandbox business account

### Testing Flow:
1. Start your backend: `cd backend && npm run dev`
2. Start your frontend: `cd client && npm run dev`
3. Book an appointment and select PayPal
4. You'll see PayPal buttons
5. Click PayPal and log in with the **sandbox buyer account**
6. Complete the payment
7. Check the email notification sent to Anrobel32@gmail.com

## Step 8: Webhook Setup (Optional but Recommended)

1. In PayPal Developer Dashboard, go to your app
2. Scroll to **Webhooks**
3. Click **Add Webhook**
4. Webhook URL: `https://your-domain.com/api/payments/paypal-webhook`
5. Select events:
   - Payment capture completed
   - Payment capture denied
6. Save the Webhook ID for your backend

## Common Issues & Solutions

**"Invalid Client ID"**
- Make sure you're using Sandbox credentials, not Live
- Check for extra spaces in your .env file

**"Cannot process payment"**
- Ensure you're logged in with a sandbox account, not real PayPal
- Clear cookies and try again

**"CORS Error"**
- Make sure your backend CORS is configured properly
- Check that frontend is proxying to backend correctly

## Moving to Production

When ready for real payments:
1. Go to **Apps & Credentials > Live**
2. Create a new app for production
3. Get production Client ID and Secret
4. Update backend/.env:
   ```env
   PAYPAL_MODE=live
   PAYPAL_CLIENT_ID=LIVE_CLIENT_ID
   PAYPAL_CLIENT_SECRET=LIVE_SECRET
   ```
5. Update frontend PayPal Client ID to live version

## Security Notes

- Never commit API credentials to Git
- Use environment variables for all sensitive data
- In production, use webhook signature verification
- Always validate payment amounts on the server side