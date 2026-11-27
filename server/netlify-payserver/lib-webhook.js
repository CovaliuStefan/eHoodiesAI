// Stripe webhook: verifies the signature, then saves the paid order.
const stripeAPI = require('./stripe');
const { handleCreateTransaction } = require('./firebase/utils');

// rawBody must be the untouched request body (a string or Buffer), otherwise the signature check fails
async function handleStripeWebhook(rawBody, signature) {
    let stripeEvent;
    try {
        stripeEvent = stripeAPI.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (error) {
        return { status: 400, body: 'Invalid signature' };
    }

    if (stripeEvent.type !== 'checkout.session.completed') return { status: 200, body: 'ignored' };

    const session = stripeEvent.data.object;
    // only keep orders that were really paid
    if (session.payment_status !== 'paid') return { status: 200, body: 'not paid' };

    try {
        const full = await stripeAPI.checkout.sessions.retrieve(session.id, { expand: ['line_items'] });
        await handleCreateTransaction(full, full.line_items ? full.line_items.data : []);
        return { status: 200, body: 'saved' };
    } catch (error) {
        // a 500 makes Stripe retry later, the order id is the document id so a retry can't duplicate it
        console.error('Could not save order', session.id, error.message);
        return { status: 500, body: 'Could not save the order' };
    }
}

module.exports = { handleStripeWebhook };
