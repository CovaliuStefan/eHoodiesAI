// Helpers shared by the checkout and webhook code.

const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

function allowedOrigins() {
    return (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
}

// Only the shop itself (and localhost while developing) may call the API from a browser.
function isAllowedOrigin(origin) {
    return Boolean(origin) && (allowedOrigins().includes(origin) || LOCALHOST.test(origin));
}

// The Access-Control-Allow-Origin header is sent only for allowed origins,
// a request from any other site is blocked by the browser.
function corsHeaders(origin, methods = 'POST, OPTIONS') {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Methods': methods,
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
        'Vary': 'Origin',
        'X-Content-Type-Options': 'nosniff',
    };
    if (isAllowedOrigin(origin)) headers['Access-Control-Allow-Origin'] = origin;
    return headers;
}

// Where Stripe sends the customer after paying (only trusted origins, else the default site).
function resolveReturnUrl(origin) {
    return isAllowedOrigin(origin) ? origin : (process.env.WEB_APP_URL || process.env.WEB_APP_URLL);
}

// Small in-memory limiter. A serverless instance is short lived, so this only slows
// down simple abuse; real protection is Stripe's own limits plus the checks in the code.
const hits = new Map();
function rateLimited(key, max = 20, windowMs = 60000) {
    const now = Date.now();
    const recent = (hits.get(key) || []).filter(t => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear();
    return recent.length > max;
}

function clientIp(headers = {}) {
    return (headers['x-nf-client-connection-ip'] || headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
}

module.exports = { isAllowedOrigin, corsHeaders, resolveReturnUrl, rateLimited, clientIp };
