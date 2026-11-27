const { getOrderStatus } = require('../lib-orders');
const { corsHeaders, isAllowedOrigin, rateLimited, clientIp } = require('../lib-common');

exports.handler = async (event) => {
  const origin = event.headers.origin || event.headers.Origin;
  const headers = { ...corsHeaders(origin, 'GET, OPTIONS'), 'Cache-Control': 'no-store' };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers, body: JSON.stringify({ error: 'Use GET.' }) };
  if (origin && !isAllowedOrigin(origin)) return { statusCode: 403, headers, body: JSON.stringify({ error: 'Origin not allowed.' }) };
  if (rateLimited('order:' + clientIp(event.headers), 30)) return { statusCode: 429, headers, body: JSON.stringify({ error: 'Too many requests.' }) };

  const { status, body } = await getOrderStatus((event.queryStringParameters || {}).session_id);
  return { statusCode: status, headers, body: JSON.stringify(body) };
};
