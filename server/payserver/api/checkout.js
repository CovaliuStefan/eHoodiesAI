const { createCheckoutSession } = require('../lib-checkout');

// Local Express version of the Netlify function, same logic and same responses.
async function checkout(req, res) {
    const { status, body } = await createCheckoutSession({ ...(req.body || {}), origin: req.headers.origin });
    res.status(status).json(body);
}

module.exports = checkout;
