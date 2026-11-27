// Firestore access through the Admin SDK. It runs only on the server with a service
// account, so the database rules can block every write coming from browsers.
const admin = require('firebase-admin');

function getDb() {
    if (!admin.apps.length) {
        const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
        if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
        // accepts the JSON itself or the same JSON encoded as base64 (easier to paste in a dashboard)
        const json = raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
        admin.initializeApp({ credential: admin.credential.cert(JSON.parse(json)) });
    }
    return admin.firestore();
}

// the cart only needs products by id
async function handleFetchProducts(filters) {
    const ids = (filters && filters.id && filters.id.value) || [];
    if (!ids.length) return [];
    const snapshot = await getDb().collection('items').where('id', 'in', ids.slice(0, 10)).get();
    return snapshot.docs.map(doc => ({ ...doc.data(), documentID: doc.id }));
}

// the order id is the payment intent, so Stripe retrying the webhook can't create a second order
async function handleCreateTransaction(session, lineItems) {
    if (!session || !session.payment_intent) throw new Error('Session without payment intent');
    const shipping = (session.shipping_details || session.shipping || {}).address || {};
    const details = session.customer_details || {};

    await getDb().collection('transactions').doc(String(session.payment_intent)).set({
        aAaFastDATA: {
            email: details.email || null,
            name: details.name || null,
            postal_code: shipping.postal_code || null,
            city: shipping.city || null,
            country: shipping.country || null,
            amount_subtotal: session.amount_subtotal,
            amount_total: session.amount_total,
            payment_method_types: session.payment_method_types || [],
            payment_status: session.payment_status,
            amount_shipping: session.total_details ? session.total_details.amount_shipping : 0,
            items: lineItems.map(item => ({
                itemName: item.description,
                quantity: item.quantity,
                amount_total: item.amount_total,
            })),
            statusOrder: 'placed',
            date_numeric: Date.now(),
            date: new Date(),
        },
        customer_details: { email: details.email || null, name: details.name || null },
        currency: session.currency,
        amount_total: session.amount_total,
        payment_status: session.payment_status,
        statusOrder: 'placed',
    });
}

module.exports = { handleFetchProducts, handleCreateTransaction };
