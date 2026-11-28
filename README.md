# eHoodies

[![CI](https://github.com/CovaliuStefan/eHoodiesAI/actions/workflows/ci.yml/badge.svg)](https://github.com/CovaliuStefan/eHoodiesAI/actions/workflows/ci.yml)

A full-stack clothing store. I started it in high school with React and CSS written by hand, and later reworked the catalog, the payment flow, the API and the security. Customers can browse and filter a catalog of about 1,500 products, sign in, keep favorites, and pay with Stripe. An AI stylist suggests a complete outfit for the product you are looking at.

**Live demo:** _add your link here_ &nbsp;·&nbsp; Test card: `4242 4242 4242 4242`, any future date, any CVC.

![Home page](docs/screenshots/home.png)

## Features

- **Catalog** with categories, search, sorting and filters for size, color, brand, price and sale. Several values per filter, and the whole state lives in the URL, so every view can be linked and reloaded.
- **Product pages** with a gallery, color variants grouped under one product, size picker, details, and the AI outfit stylist.
- **Accounts** with email or Google sign in, favorites, a cart that follows the account (guests keep a local cart that is merged on login), and order history.
- **Payments** with Stripe hosted Checkout. The server prices the cart from the database, and the success page confirms the payment with the server before emptying the cart.
- **AI stylist** through OpenRouter, called from a serverless function so the key never reaches the browser. If the AI is down it falls back to a rule-based suggestion.
- **Admin page** to add products and import the sample catalog.
- **Works without any keys.** If Firebase is not configured or can't be reached, the app uses a bundled copy of the catalog.

| Catalog | Product | Cart | Mobile |
|---|---|---|---|
| ![Catalog](docs/screenshots/catalog.png) | ![Product page](docs/screenshots/product.png) | ![Cart](docs/screenshots/cart.png) | ![Mobile](docs/screenshots/mobile.png) |

## Tech stack

| Area | Used |
|---|---|
| Front end | React 18, React Router 6 (lazy routes), Redux + redux-thunk + redux-persist, hand-written CSS |
| Data | Firebase Auth, Cloud Firestore, security rules |
| Payments | Stripe Checkout (hosted page), signed webhooks |
| Backend | Netlify Functions (Node), Firebase Admin SDK; same logic also runs as a local Express server |
| AI | OpenRouter (Gemini and Mistral free models) behind a proxy function |
| Tests and CI | Jest + React Testing Library, Node's built-in test runner, GitHub Actions |
| Hosting | Netlify (free tier) |

## Architecture

The browser reads the catalog and the user's own profile from Firestore (protected by security rules). Anything that involves money or secrets goes through the serverless functions, which are the only code that talks to Stripe, OpenRouter, and Firestore with admin rights.

```mermaid
flowchart LR
    App["React app"] -- "read catalog,<br/>own profile" --> FS[("Firestore")]
    App -- "sign in" --> Auth["Firebase Auth"]
    App -- "create session,<br/>check order, AI" --> Fn["Netlify functions"]
    App -. "redirect to pay" .-> Stripe["Stripe Checkout"]
    Fn -- "read prices,<br/>write orders (Admin SDK)" --> FS
    Fn -- "sessions" --> Stripe
    Stripe -- "signed webhook" --> Fn
    Fn --> OR["OpenRouter"]
```

More detail, including the checkout sequence, the data model, the folder layout and the trade-offs, is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). The API is described in [docs/openapi.yaml](docs/openapi.yaml).

## Run it locally

```bash
cd store
cp .env.example .env.local     # optional, see below
npm install
npm start                      # http://localhost:3000
```

With no `.env.local` the shop runs on the bundled catalog; login and checkout need real keys.

To run the full stack you need a Firebase project (Auth and Firestore), a Stripe account in test mode, and the payment server:

```bash
cd server/netlify-payserver
cp .env.example .env           # Stripe keys, Firebase service account, allowed origins
npm install
npx netlify dev                # functions at http://localhost:8888
```

Then set `REACT_APP_PAYMENT_API=http://localhost:8888` in `store/.env.local`. For webhooks locally use the Stripe CLI (`stripe listen --forward-to localhost:8888/.netlify/functions/webhook`). Once Firestore is connected, open `/admin-user` with your admin account to import the sample products.

## Deploy for free, with no keys

The store runs as a demo with nothing configured: no Firebase, no Stripe, no environment variables.

1. Push the repo to GitHub and import it in Netlify (*Add new site > Import an existing project*).
2. Set the **base directory** to `store` and leave every environment variable empty. `netlify.toml` has the build command and publish folder.
3. Deploy. Catalog, filters, product pages and cart work from the bundled catalog. Accounts are switched off, and checkout shows a demo confirmation page without charging anything.

## Deploy with accounts and payments (free)

1. Do the steps above first.
2. Add the variables from `store/.env.example` in Site settings, plus `OPENROUTER_API_KEY`.
3. Deploy `server/netlify-payserver` as a second Netlify site with the variables from its `.env.example`, and set `ALLOWED_ORIGINS` to the shop's address.
4. In the Stripe dashboard, add a webhook for `checkout.session.completed` pointing to that site's `/.netlify/functions/webhook`.
5. In Firebase, add the shop's domain under Authentication > Settings > Authorized domains, and publish `firestore.rules` (replace `ADMIN_UID`).

## Security

- The webhook verifies Stripe's signature on the raw body, saves only paid orders, and uses the payment id as document id, so retries can't duplicate an order.
- Orders are written with the Firebase Admin SDK, so the rules can block every browser write to `transactions`.
- Prices are read from Firestore on the server; the browser sends only product ids and quantities. Quantities and email are validated and request size is capped.
- CORS and the post-payment redirect are limited to `ALLOWED_ORIGINS`. There is a basic in-memory rate limit, and errors don't leak details.
- Firestore rules: public catalog reads, admin-only writes, users can change only their own `cart`, `favorites` and `displayName`, orders readable only by the customer's email, everything else closed.
- Secret keys live only in server environment variables. The Firebase web config and the shop's code are public by design.
- Security headers are set in `store/netlify.toml`.

## Tests

```bash
cd store && npm test                       # URL/filter helpers, local catalog filtering
cd server/netlify-payserver && npm test    # checkout, webhook, order status, CORS (Stripe and Firestore are faked, no keys needed)
```

GitHub Actions runs both, plus the production build, on every push and pull request.

## Project structure

```
.
├── docs/                        architecture notes, OpenAPI spec, screenshots
├── firestore.rules              database security rules
├── server/
│   ├── netlify-payserver/       deployed API: functions/ (HTTP) + lib-*.js (logic) + test/
│   └── payserver/               same logic as a local Express server
└── store/                       React app
    ├── netlify/functions/ai.js  OpenRouter proxy
    ├── scripts/                 product catalog generator
    └── src/
        ├── services/            apiClient (fetch wrapper), paymentApi
        ├── firebase/            data layer: client, products, users, orders, demo catalog
        ├── hooks/               useAuthListener, useOrderStatus
        ├── redux/               user, products, cart, transactions
        ├── utils/               URL query helpers, category aliases
        ├── components/          ErrorBoundary, NotFound, ProductImage
        ├── z_homepage/          home page, header, footer, cart, login, profile...
        ├── z_site2/             catalog, filters, product page
        ├── checkout/            checkout form
        ├── admin/               admin page and the product list
        └── __tests__/
```

## What I learned and what this shows

- Designing the payment flow so the browser is never trusted: prices from the database, signed webhooks, idempotent order writes, and a success page that verifies instead of assuming.
- Writing database security rules and thinking through who can read and write each collection.
- Splitting a large, grown-over-time front end into layers (services, data layer, hooks) without rewriting the UI, and keeping URL-based filter state consistent.
- Building a fallback path (bundled catalog, placeholder images) so the app degrades instead of breaking when a service is missing.
- Testing server code by faking Stripe and Firestore, and setting up CI.
- Being honest about limits. The older page components still have long files and Romanian-named CSS classes from the first version, the rate limiter is in memory, and the front end is JavaScript, not TypeScript. The list of what I would change next is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#decisions-and-trade-offs).

The store UI uses Romanian category names in the URLs and database because they were the original keys; the labels shown to users are in English.
