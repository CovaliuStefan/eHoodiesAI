const { handleStripeWebhook } = require('../lib-webhook');

// the route uses express.raw, so req.body is the original Buffer the signature needs
async function webhook(req, res) {
    const { status, body } = await handleStripeWebhook(req.body, req.headers['stripe-signature']);
    res.status(status).send(body);
}

module.exports = webhook;
