#!/bin/bash

echo "Installing payment and email dependencies..."

# Install Stripe
npm install stripe

# Install nodemailer for email sending
npm install nodemailer

echo "All dependencies installed successfully!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env and fill in your test API keys"
echo "2. For Stripe test keys, go to: https://dashboard.stripe.com/test/apikeys"
echo "3. For PayPal sandbox, go to: https://developer.paypal.com/dashboard/"
echo "4. For Gmail app password, enable 2FA and create app password at: https://myaccount.google.com/apppasswords"