import { config } from "../config";

const env = process.env;

// Without a Firebase project in .env.local the app runs in demo mode:
// products come from the bundled catalog and login is disabled.
export const isFirebaseConfigured = config.firebaseConfigured;

export const firebaseConfig = {
    // placeholder values keep the SDK from throwing at startup in demo mode
    apiKey: env.REACT_APP_FIREBASE_API_KEY || 'demo-api-key',
    authDomain: env.REACT_APP_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
    projectId: env.REACT_APP_FIREBASE_PROJECT_ID || 'demo-project',
    storageBucket: env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.REACT_APP_FIREBASE_APP_ID,
    measurementId: env.REACT_APP_FIREBASE_MEASUREMENT_ID
};
