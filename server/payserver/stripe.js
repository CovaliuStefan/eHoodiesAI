const stripeAPI = require('stripe')(process.env.STRIPE_SK_TEST);


module.exports = stripeAPI;