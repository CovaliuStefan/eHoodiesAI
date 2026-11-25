// Base URL of the payment server (Netlify functions). Set REACT_APP_PAYMENT_API
// in .env.local to use your own, for example http://localhost:8888 with `netlify dev`.
const API = process.env.REACT_APP_PAYMENT_API || 'https://payserverfornetlify.netlify.app';

export async function fetchFromAPI(endpoint, opts){
    const { method, body } = { method: 'POST', body: null, ...opts};

    const res = await fetch(`${API}/${endpoint}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
        ...(body && {body: JSON.stringify(body) }),
    });

    let data = {};
    try { data = await res.json(); } catch (e) { /* empty body */ }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
}
