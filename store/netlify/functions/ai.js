// Small proxy for OpenRouter so the API key stays on the server
// and never ends up in the browser bundle.
const ALLOWED_MODELS = [
  'google/gemini-2.0-flash-exp:free',
  'mistralai/mistral-7b-instruct:free',
];
const MAX_MESSAGES = 4;
const MAX_CONTENT = 8000;     // characters per message
const MAX_PER_MINUTE = 10;    // per visitor, per server instance

const hits = new Map();
const limited = (ip) => {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 2000) hits.clear();
  return recent.length > MAX_PER_MINUTE;
};

// the shop itself (its Netlify URL), the extra origins from ALLOWED_ORIGINS and localhost
const originAllowed = (origin) => {
  if (!origin) return false;
  const allowed = [process.env.URL, ...(process.env.ALLOWED_ORIGINS || '').split(',')].map(s => (s || '').trim()).filter(Boolean);
  return allowed.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin);
};

const reply = (statusCode, body, origin) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin',
    ...(originAllowed(origin) ? { 'Access-Control-Allow-Origin': origin } : {}),
  },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

exports.handler = async (event) => {
  const origin = event.headers.origin;
  if (event.httpMethod === 'OPTIONS') {
    return { ...reply(204, '', origin), headers: { ...reply(204, '', origin).headers, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } };
  }
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Use POST.' }, origin);
  if (!originAllowed(origin)) return reply(403, { error: 'Origin not allowed.' }, origin);
  if (!process.env.OPENROUTER_API_KEY) return reply(503, { error: 'AI is not configured.' }, origin);
  if (limited(event.headers['x-nf-client-connection-ip'] || 'unknown')) return reply(429, { error: 'Too many requests.' }, origin);

  let payload;
  try { payload = JSON.parse(event.body || '{}'); } catch { return reply(400, { error: 'Bad JSON.' }, origin); }
  const { model, messages } = payload;

  const valid = ALLOWED_MODELS.includes(model)
    && Array.isArray(messages) && messages.length > 0 && messages.length <= MAX_MESSAGES
    && messages.every(m => m && ['system', 'user'].includes(m.role) && typeof m.content === 'string' && m.content.length <= MAX_CONTENT);
  if (!valid) return reply(400, { error: 'Invalid request.' }, origin);

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: messages.map(({ role, content }) => ({ role, content })), temperature: 0.4, max_tokens: 300 }),
    });
    return reply(res.status, await res.text(), origin);
  } catch (e) {
    return reply(502, { error: 'AI is unavailable.' }, origin);
  }
};
