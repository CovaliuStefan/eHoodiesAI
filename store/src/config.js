// One place for everything that comes from the environment.
const env = process.env;

export const config = {
    // base URL of the payment API (Netlify functions or the local Express server).
    // Empty = demo mode: checkout shows the confirmation page without charging or saving anything.
    paymentApi: (env.REACT_APP_PAYMENT_API || '').replace(/\/$/, ''),
    paymentConfigured: Boolean(env.REACT_APP_PAYMENT_API),
    // with no Firebase project configured the shop runs on the bundled catalog
    firebaseConfigured: Boolean(env.REACT_APP_FIREBASE_API_KEY && env.REACT_APP_FIREBASE_PROJECT_ID),
    adminUid: env.REACT_APP_ADMIN_UID || '',
    isProduction: env.NODE_ENV === 'production',
};
