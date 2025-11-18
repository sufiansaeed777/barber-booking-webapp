import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';
import serviceRoutes from './routes/services.js';
import appointmentsRoutes from './routes/appointments.js';
import paymentsRoutes from './routes/payments.js';
import stripeCheckoutRoutes from './routes/stripe-checkout.js';
import stripeWebhookRoutes from './routes/stripe-webhook.js';
import contactRoutes from './routes/contact.js';
import testEmailRoute from './test-payment-email.js';
import { startWebhookMonitoring } from './utils/webhook-monitor.js';

const app = express();
app.use(cors());

// IMPORTANT: Stripe webhook needs raw body, so it must be registered BEFORE express.json()
app.use('/api/stripe', stripeWebhookRoutes);

// Now apply JSON parsing for other routes
app.use(express.json());

app.get('/api/ping', (_, res) => res.json({ ok: true }));
app.use('/api/services', serviceRoutes);
app.use('/api', appointmentsRoutes);
app.use('/api', paymentsRoutes);
app.use('/api', stripeCheckoutRoutes);
app.use('/api/contact', contactRoutes);
app.use(testEmailRoute);

const PORT = process.env.PORT || 5002;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/barber';

mongoose.connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API ➜ http://localhost:${PORT}`);
      // Start webhook monitoring
      startWebhookMonitoring();
    });
  })
  .catch(console.error);
