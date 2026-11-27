require('dotenv').config({ path: './.env' });
const express = require('express');
const checkout = require('./api/checkout');
const webhook = require('./api/webhook');
const { getOrderStatus } = require('./lib-orders');
const { corsHeaders, isAllowedOrigin, rateLimited } = require('./lib-common');

const app = express();
app.disable('x-powered-by');

// basic security headers
app.use((req, res, next) => {
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
        'Strict-Transport-Security': 'max-age=15552000; includeSubDomains',
    });
    next();
});

// Stripe calls this one, it needs the untouched body to verify the signature
app.post('/webhook', express.raw({ type: 'application/json', limit: '1mb' }), webhook);

// everything else is called from the shop's browser
app.use(express.json({ limit: '10kb' }));
app.use((req, res, next) => {
    const origin = req.headers.origin;
    res.set(corsHeaders(origin));
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    if (origin && !isAllowedOrigin(origin)) return res.status(403).json({ error: 'Origin not allowed.' });
    next();
});

app.get('/', (req, res) => res.json({ ok: true }));
app.get('/order-status', async (req, res) => {
    const { status, body } = await getOrderStatus(req.query.session_id);
    res.set('Cache-Control', 'no-store').status(status).json(body);
});
app.post('/create-checkout-session', (req, res, next) => {
    if (rateLimited(req.ip, 15)) return res.status(429).json({ error: 'Too many requests, try again in a minute.' });
    next();
}, checkout);

// bad JSON and other errors never leak details
app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ error: err.status === 400 ? 'Invalid request.' : 'Server error.' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log('payserver listening on port', PORT));
