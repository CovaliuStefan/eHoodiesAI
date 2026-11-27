const { createCheckoutSession } = require('../lib-checkout');
const { corsHeaders, isAllowedOrigin, rateLimited, clientIp } = require('../lib-common');

const MAX_BODY = 10 * 1024; // a cart never needs more than this

exports.handler = async (event) => {
  const origin = event.headers.origin || event.headers.Origin;
  const headers = corsHeaders(origin);

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: JSON.stringify({ error: 'Use POST.' }) };
  // browsers always send Origin on cross-site POSTs, so unknown sites are refused here too
  if (origin && !isAllowedOrigin(origin)) return { statusCode: 403, headers, body: JSON.stringify({ error: 'Origin not allowed.' }) };
  if (rateLimited(clientIp(event.headers), 15)) return { statusCode: 429, headers, body: JSON.stringify({ error: 'Too many requests, try again in a minute.' }) };
  if ((event.body || '').length > MAX_BODY) return { statusCode: 413, headers, body: JSON.stringify({ error: 'Request too large.' }) };

  let payload;
  try { payload = JSON.parse(event.body || '{}'); }
  catch { return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid request.' }) }; }

  const { status, body } = await createCheckoutSession({ ...payload, origin });
  return { statusCode: status, headers, body: JSON.stringify(body) };
};
