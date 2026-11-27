import { config } from '../config';
import { request } from './apiClient';

const endpoint = (name) => `${config.paymentApi}/.netlify/functions/${name}`;

// Starts a Stripe Checkout session. The server prices the cart from the database
// and answers with the hosted page `url`, so the browser doesn't need Stripe.js.
export function createCheckoutSession({ lineItems, email }) {
    return request(endpoint('create-checkout-session'), {
        method: 'POST',
        body: { line_items: lineItems, customer_email: email, origin: window.location.origin },
    });
}

// Asks the server (and through it Stripe) if the checkout was really paid.
export function getOrderStatus(sessionId) {
    return request(`${endpoint('order-status')}?session_id=${encodeURIComponent(sessionId)}`, { retries: 2 });
}
