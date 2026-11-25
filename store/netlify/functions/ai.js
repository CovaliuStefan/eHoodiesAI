// Small proxy for OpenRouter so the API key stays on the server
// and never ends up in the browser bundle.
const ALLOWED_MODELS = [
  'google/gemini-2.0-flash-exp:free',
  'mistralai/mistral-7b-instruct:free',
];

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };
  if (!process.env.OPENROUTER_API_KEY) return { statusCode: 503, body: 'AI is not configured' };

  let payload;
  try { payload = JSON.parse(event.body); } catch { return { statusCode: 400, body: 'Bad JSON' }; }
  const { model, messages } = payload;
  if (!ALLOWED_MODELS.includes(model) || !Array.isArray(messages)) {
    return { statusCode: 400, body: 'Invalid request' };
  }

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model, messages, temperature: 0.4 }),
  });
  return { statusCode: res.status, headers: { 'Content-Type': 'application/json' }, body: await res.text() };
};
