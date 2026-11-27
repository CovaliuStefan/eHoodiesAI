// Lets the shop ask "was this checkout really paid?" after Stripe sends the customer back.
// The browser can't be trusted to say it, so the answer comes from Stripe through the server.
const stripeAPI = require('./stripe');

const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;

// the email is only a hint for the customer, so it is partly hidden
function maskEmail(email) {
    if (!email || !email.includes('@')) return null;
    const [name, domain] = email.split('@');
    return `${name[0]}${'*'.repeat(Math.max(1, name.length - 1))}@${domain}`;
}

async function getOrderStatus(sessionId) {
    if (typeof sessionId !== 'string' || !SESSION_ID.test(sessionId)) {
        return { status: 400, body: { error: 'Invalid session id.' } };
    }
    try {
        const session = await stripeAPI.checkout.sessions.retrieve(sessionId);
        return {
            status: 200,
            body: {
                paid: session.payment_status === 'paid',
                paymentStatus: session.payment_status,
                amountTotal: session.amount_total,
                currency: session.currency,
                email: maskEmail(session.customer_details && session.customer_details.email),
            },
        };
    } catch (error) {
        if (error.statusCode === 404 || error.code === 'resource_missing') {
            return { status: 404, body: { error: 'Order not found.' } };
        }
        console.error('Order lookup failed:', error.message);
        return { status: 502, body: { error: 'Could not check the order.' } };
    }
}

module.exports = { getOrderStatus, maskEmail };
