import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import {Provider} from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import {store,persistor} from './redux/createStore';
import {Elements} from '@stripe/react-stripe-js';
import {loadStripe} from '@stripe/stripe-js';

// if Stripe.js is blocked (ad blockers, offline) the shop still has to load
const stripeKey = process.env.REACT_APP_STRIPE_PK_TEST;
const stripePromise = stripeKey ? loadStripe(stripeKey).catch(() => null) : null;

const root = ReactDOM.createRoot(document.getElementById("root"))

root.render(
  <React.StrictMode>
      <Provider store={store}>
        <Elements stripe={stripePromise}>
          <PersistGate persistor={persistor}>
            <App />
          </PersistGate>
        </Elements>
      </Provider>
  </React.StrictMode>,
);

reportWebVitals();
