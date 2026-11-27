const test = require('node:test');
const assert = require('node:assert');
const Module = require('module');

// replace Stripe and Firestore with fakes, the real ones need keys
let lastSession = null;
let savedOrder = null;
const fakeStripe = {
  checkout: { sessions: {
    create: async (x) => { lastSession = x; return { id: 'cs_test_1', url: 'https://checkout.stripe.test/c/pay/cs_test_1' }; },
    retrieve: async (id) => { if (id === 'cs_test_missing0000') { const e = new Error('nope'); e.code = 'resource_missing'; throw e; } return { id: 'cs_1', customer_details: { email: 'maria@example.com' }, currency: 'ron', payment_intent: 'pi_1', payment_status: 'paid', amount_total: 2000, line_items: { data: [{ description: 'Hoodie', quantity: 1, amount_total: 2000 }] } }; },
  } },
  webhooks: { constructEvent: (body, sig) => { if (sig !== 'good') throw new Error('bad'); return JSON.parse(body); } },
};
const fakeDb = {
  handleFetchProducts: async (f) => f.id.value.filter(i => i !== 'gone').map(id => ({ id, name: 'P' + id, price: '108.5' })),
  handleCreateTransaction: async (session, items) => { savedOrder = { session, items }; },
};
const load = Module._load;
Module._load = function (request, ...rest) {
  if (request === './stripe') return fakeStripe;
  if (request === './firebase/utils') return fakeDb;
  return load.call(this, request, ...rest);
};

process.env.ALLOWED_ORIGINS = 'https://shop.example';
process.env.WEB_APP_URL = 'https://default.example';
const { createCheckoutSession } = require('../lib-checkout');
const { handleStripeWebhook } = require('../lib-webhook');
const { getOrderStatus, maskEmail } = require('../lib-orders');
const { corsHeaders, isAllowedOrigin, rateLimited } = require('../lib-common');

test('rejects an empty cart and a bad email', async () => {
  assert.strictEqual((await createCheckoutSession({ line_items: {}, customer_email: 'a@b.co' })).status, 400);
  assert.strictEqual((await createCheckoutSession({ line_items: { a: 1 }, customer_email: 'nope' })).status, 400);
});

test('rejects products that do not exist', async () => {
  assert.strictEqual((await createCheckoutSession({ line_items: { gone: 1 }, customer_email: 'a@b.co' })).status, 400);
});

test('prices come from the database and quantities are capped', async () => {
  const res = await createCheckoutSession({ line_items: { a: 2, b: 999, c: 'x', d: -3 }, customer_email: 'a@b.co', origin: 'https://shop.example' });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.url, 'https://checkout.stripe.test/c/pay/cs_test_1');
  const sent = lastSession.line_items.map(i => [i.quantity, i.price_data.unit_amount]);
  assert.deepStrictEqual(sent, [[2, 10850], [20, 10850]]);
});

test('the return url is only taken from trusted origins', async () => {
  await createCheckoutSession({ line_items: { a: 1 }, customer_email: 'a@b.co', origin: 'https://evil.example' });
  assert.ok(lastSession.success_url.startsWith('https://default.example/'));
  await createCheckoutSession({ line_items: { a: 1 }, customer_email: 'a@b.co', origin: 'https://shop.example' });
  assert.ok(lastSession.success_url.startsWith('https://shop.example/'));
});

test('CORS only answers allowed origins', () => {
  assert.strictEqual(isAllowedOrigin('https://shop.example'), true);
  assert.strictEqual(isAllowedOrigin('http://localhost:3000'), true);
  assert.strictEqual(isAllowedOrigin('https://evil.example'), false);
  assert.strictEqual(corsHeaders('https://evil.example')['Access-Control-Allow-Origin'], undefined);
  assert.strictEqual(corsHeaders('https://shop.example')['Access-Control-Allow-Origin'], 'https://shop.example');
});

test('webhook refuses a bad signature and saves only paid orders', async () => {
  const paid = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_1', payment_status: 'paid' } } });
  const unpaid = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_2', payment_status: 'unpaid' } } });
  assert.strictEqual((await handleStripeWebhook(paid, 'forged')).status, 400);
  savedOrder = null;
  assert.strictEqual((await handleStripeWebhook(unpaid, 'good')).status, 200);
  assert.strictEqual(savedOrder, null);
  assert.strictEqual((await handleStripeWebhook(paid, 'good')).status, 200);
  assert.strictEqual(savedOrder.items.length, 1);
});

test('rate limiter blocks after too many calls', () => {
  let blocked = false;
  for (let i = 0; i < 30; i++) if (rateLimited('1.2.3.4', 20)) blocked = true;
  assert.strictEqual(blocked, true);
});

test('order status only accepts real looking session ids', async () => {
  assert.strictEqual((await getOrderStatus('../../etc/passwd')).status, 400);
  assert.strictEqual((await getOrderStatus(undefined)).status, 400);
  assert.strictEqual((await getOrderStatus('cs_test_missing0000')).status, 404);
});

test('order status tells if it was paid and hides the email', async () => {
  const res = await getOrderStatus('cs_test_abcdefghij1234');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.paid, true);
  assert.strictEqual(res.body.currency, 'ron');
  assert.strictEqual(res.body.email, 'm****@example.com');
  assert.strictEqual(maskEmail('a@b.co'), 'a*@b.co');
});
