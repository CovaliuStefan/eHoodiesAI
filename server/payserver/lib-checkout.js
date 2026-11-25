// Shared checkout logic. Returns { status, body } so any wrapper
// (Netlify function, Express route) can send it as it likes.
const stripeAPI = require('./stripe');
const { handleFetchProducts } = require('./firebase/utils');

const CURRENCY = 'ron';           // the shop shows prices in lei
const SHIPPING_AMOUNT = 1500;     // 15 lei, in bani
const MAX_QTY = 20;

// Where Stripe sends the customer after paying. The browser tells us its origin,
// but we only trust it if it is on the allow list (so nobody can redirect to a phishing site).
function resolveReturnUrl(origin) {
    const fallback = process.env.WEB_APP_URL || process.env.WEB_APP_URLL;
    const allowed = (process.env.ALLOWED_ORIGINS || '')
        .split(',').map(s => s.trim()).filter(Boolean);
    const isLocal = /^http:\/\/localhost:\d+$/.test(origin || '');
    if (origin && (allowed.includes(origin) || isLocal)) return origin;
    return fallback;
}

function cleanCart(lineItems) {
    if (!lineItems || typeof lineItems !== 'object') return null;
    const cart = {};
    for (const [id, qty] of Object.entries(lineItems)) {
        const n = Number(qty);
        if (!Number.isInteger(n) || n < 1) continue;
        cart[id] = Math.min(n, MAX_QTY);
    }
    return Object.keys(cart).length ? cart : null;
}

async function createCheckoutSession({ line_items, customer_email, origin }) {
    const cart = cleanCart(line_items);
    if (!cart) return { status: 400, body: { error: 'Your cart is empty.' } };
    if (!customer_email || !/^\S+@\S+\.\S+$/.test(customer_email)) {
        return { status: 400, body: { error: 'Please enter a valid email.' } };
    }

    // Firestore "in" accepts at most 10 values
    const ids = Object.keys(cart);
    const chunks = [];
    for (let i = 0; i < ids.length; i += 10) chunks.push(ids.slice(i, i + 10));
    const products = (await Promise.all(
        chunks.map(chunk => handleFetchProducts({ id: { operator: 'in', value: chunk } }))
    )).flat();

    // prices always come from the database, never from the browser
    const stripeItems = products.map(item => ({
        quantity: cart[item.id],
        price_data: {
            currency: CURRENCY,
            unit_amount: Math.round(Number(item.price) * 100),
            product_data: { name: item.name },
        },
    }));
    if (!stripeItems.length) return { status: 400, body: { error: 'Those products are no longer available.' } };

    const returnUrl = resolveReturnUrl(origin);
    try {
        const session = await stripeAPI.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            line_items: stripeItems,
            customer_email,
            success_url: `${returnUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${returnUrl}/canceled`,
            shipping_address_collection: { allowed_countries: ['RO', 'GB', 'US'] },
            shipping_options: [{
                shipping_rate_data: {
                    type: 'fixed_amount',
                    fixed_amount: { amount: SHIPPING_AMOUNT, currency: CURRENCY },
                    display_name: 'Next day delivery',
                    delivery_estimate: {
                        minimum: { unit: 'business_day', value: 1 },
                        maximum: { unit: 'business_day', value: 1 },
                    },
                },
            }],
        });
        return { status: 200, body: { sessionId: session.id } };
    } catch (error) {
        console.error('Stripe session error:', error.message);
        return { status: 502, body: { error: 'Could not start the payment. Please try again.' } };
    }
}

module.exports = { createCheckoutSession };
