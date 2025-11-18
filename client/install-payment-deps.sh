#!/bin/bash

echo "Installing payment dependencies for client..."

# Install Stripe
npm install @stripe/stripe-js

# Install PayPal SDK (optional, for full integration)
# npm install @paypal/paypal-js

echo "Client payment dependencies installed successfully!"