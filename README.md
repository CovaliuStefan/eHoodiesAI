# eHoodies

A clothing store I started in high school and kept improving: React front end, Firebase for data and login, Stripe for payments, and an AI stylist that suggests a full outfit for the product you are looking at.

**Live demo:** _add your link here_

## What it does

- Catalog of 300 products with search, categories and filters (size, color, brand, price, sale) and sorting.
- Products with several colors are grouped, so you switch color on the product page instead of seeing duplicates in the catalog.
- Sign up with email or Google, favorites list, cart that follows the account, and order history on the profile page.
- Stripe Checkout. Prices are checked on the server from the database, so they can't be changed from the browser.
- AI outfit stylist (OpenRouter, called through a small serverless function so the key stays private). If the AI is unavailable it falls back to a rule-based suggestion.
- Admin page to add products.
- If Firestore can't be reached (quota, offline), the app falls back to a bundled copy of the catalog, so the demo never loads empty.

## Stack

React 18, Redux (+ redux-persist), React Router 6, Firebase Auth and Firestore, Stripe, Node/Express payment server (`server/payserver`), Netlify functions.

## Run it

```bash
cd store
cp .env.example .env.local   # fill in your Firebase and Stripe keys
npm install
npm start
```

Without Firebase keys the shop still runs on the bundled catalog. Logging in and checkout need real keys.

Test payment: card `4242 4242 4242 4242`, any future date, any CVC.

## Deploy (free)

The `store` folder is a static React app, so Netlify, Vercel or Cloudflare Pages all work. On Netlify:

1. Import the repo, set **base directory** to `store` (build `npm run build`, publish `build`; `netlify.toml` already says so).
2. Add the variables from `.env.example` in Site settings > Environment variables, plus `OPENROUTER_API_KEY` for the stylist.
3. In Firebase Authentication > Settings > Authorized domains, add your Netlify domain (needed for Google login).
4. In the payment server, set the site URL used for the Stripe success/cancel redirects to your new domain.

## Backend

- `server/netlify-payserver` is the deployed one: Netlify functions for checkout and the Stripe webhook. Prices are read from Firestore and charged in RON.
- `server/payserver` is the same checkout logic as a local Express server.
- Set these on the payment server: `STRIPE_SK_TEST`, `STRIPE_WEBHOOK_SECRET`, the `FIREBASE_*` variables, `WEB_APP_URL` (default return URL) and `ALLOWED_ORIGINS` (comma separated list of sites allowed to redirect back to, for example your new Netlify domain).
- `firestore.rules` has suggested security rules for the database.

## Notes

The store UI uses Romanian category names because they are the keys in the database.
