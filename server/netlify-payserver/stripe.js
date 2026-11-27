const key = process.env.STRIPE_SK_TEST || process.env.STRIPE_SECRET_KEY;
if (!key) console.error('Stripe secret key is missing (set STRIPE_SECRET_KEY on the server).');

module.exports = require('stripe')(key || 'sk_missing');
