# Stripe Webhook Setup Guide

## Setting up Stripe Webhooks for Reliable Email/SMS Notifications

### Why Webhooks?
Without webhooks, emails are only sent when customers return to your site after payment. If they close the browser immediately after paying, no notifications are sent. Webhooks ensure notifications are ALWAYS sent, regardless of user behavior.

### Step 1: Set Up Local Testing (Development)
1. Install Stripe CLI: https://stripe.com/docs/stripe-cli
2. Login to Stripe CLI:
   ```bash
   stripe login
   ```

3. Forward webhooks to your local server:
   ```bash
   stripe listen --forward-to localhost:5002/api/stripe/webhook
   ```

4. Copy the webhook signing secret shown (starts with `whsec_`)
5. Add to your `.env` file:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_test_xxxxxxxxxxxxx
   ```

### Step 2: Set Up Production Webhook
1. Go to https://dashboard.stripe.com/webhooks
2. Click "Add endpoint"
3. Enter your endpoint URL:
   ```
   https://yourdomain.com/api/stripe/webhook
   ```
   Replace `yourdomain.com` with your actual domain

4. Select events to listen to:
   - `checkout.session.completed` ✅ (REQUIRED)
   - `payment_intent.succeeded` (optional)
   - `payment_intent.payment_failed` (optional)

5. Click "Add endpoint"
6. Copy the "Signing secret" (starts with `whsec_`)
7. Update your production `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
   ```

### Step 3: Test the Webhook
1. Make a test payment on your site
2. Check the webhook logs in Stripe Dashboard
3. Verify emails/SMS were sent

### Troubleshooting

**Webhook returns 400 error:**
- Check that `STRIPE_WEBHOOK_SECRET` is correctly set
- Ensure the webhook URL is exactly correct
- Make sure your server is publicly accessible

**Webhook returns 500 error:**
- Check server logs for errors
- Ensure all environment variables are set
- Check MongoDB connection

**No emails sent:**
- Check email configuration in `.env`
- Test with `node test-notifications.js`
- Check server logs for email errors

**Webhook not receiving events:**
- Ensure your server is running
- Check firewall/security settings
- Verify the webhook URL is correct

### Testing Checklist
- [ ] Webhook endpoint registered in Stripe
- [ ] Webhook secret added to `.env`
- [ ] Server deployed with new webhook code
- [ ] Test payment shows "webhook delivered" in Stripe
- [ ] Emails received by both customer and business
- [ ] SMS received (if Twilio configured)

### Important Notes
- The webhook endpoint is: `/api/stripe/webhook`
- Always use HTTPS in production
- Keep your webhook secret secure
- Monitor webhook logs regularly
- Webhooks have a 20-second timeout