const { handleStripeWebhook } = require('../lib-webhook');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Use POST' };
  // Netlify may base64 encode the body, the signature has to be checked on the original bytes
  const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64') : event.body;
  const { status, body } = await handleStripeWebhook(raw, event.headers['stripe-signature']);
  return { statusCode: status, body };
};
