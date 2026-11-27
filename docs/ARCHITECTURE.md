# Architecture

This document explains how eHoodies is put together and why. Everything here matches the code in this repository.

- [System overview](#system-overview)
- [Checkout flow](#checkout-flow)
- [Data model](#data-model)
- [Front end](#front-end)
- [Backend](#backend)
- [Decisions and trade-offs](#decisions-and-trade-offs)

## System overview

The browser talks to three things: Firestore directly for reading data (protected by security rules), the Netlify functions for anything that involves money or secrets, and nothing else. Stripe and OpenRouter are only ever called from the server.

```mermaid
flowchart LR
    subgraph Browser
        App["React app<br/>(Redux, React Router)"]
    end

    subgraph Netlify
        Static["Static site<br/>store/build"]
        Fn["Functions<br/>create-checkout-session<br/>order-status<br/>webhook<br/>ai"]
    end

    FS[("Firestore<br/>items, users, transactions")]
    Auth["Firebase Auth"]
    Stripe["Stripe<br/>hosted Checkout"]
    OR["OpenRouter<br/>LLM API"]

    App -- loads --> Static
    App -- "sign in" --> Auth
    App -- "read catalog, own profile<br/>(security rules)" --> FS
    App -- "create session,<br/>check order" --> Fn
    App -- "AI outfit" --> Fn
    App -. "redirect to payment page" .-> Stripe
    Fn -- "Admin SDK: read prices,<br/>write orders" --> FS
    Fn -- "create / retrieve session" --> Stripe
    Stripe -- "checkout.session.completed<br/>(signed webhook)" --> Fn
    Fn -- "chat completion" --> OR
```

If Firebase is not configured, or Firestore is empty or unreachable, the app reads the bundled catalog instead (see [demo mode](#demo-mode)).

## Checkout flow

The cart only contains product ids and quantities. Prices never come from the browser.

```mermaid
sequenceDiagram
    autonumber
    actor U as Customer
    participant A as React app
    participant F as Netlify function
    participant D as Firestore
    participant S as Stripe

    U->>A: Click "Checkout" (email + cart)
    A->>F: POST create-checkout-session<br/>{ line_items: {id: qty}, customer_email, origin }
    F->>F: Validate cart, email, origin, rate limit
    F->>D: Read products by id (Admin SDK)
    D-->>F: name, price
    F->>S: sessions.create (prices in RON, shipping, return urls)
    S-->>F: session id + hosted page url
    F-->>A: { sessionId, url }
    A->>S: window.location = url (Stripe hosted page)
    U->>S: Pays
    S-)F: POST webhook checkout.session.completed (signed)
    F->>F: Verify signature on the raw body
    F->>S: Retrieve session with line items
    F->>D: transactions/{payment_intent} = order (Admin SDK)
    S-->>U: Redirect to /success?session_id=...
    A->>F: GET order-status?session_id=...
    F->>S: Retrieve session
    F-->>A: { paid, amountTotal, currency, masked email }
    A->>A: Empty the cart only if paid
```

Things worth noticing:

- **The success page does not trust the URL.** Landing on `/success` proves nothing, so the page asks the server, which asks Stripe. The cart is cleared only after `paid: true`.
- **The webhook is the source of truth for orders**, not the browser. It runs even if the customer closes the tab after paying.
- **Retries are safe.** The order document id is the `payment_intent`, so Stripe resending the webhook overwrites the same document. If saving fails the function answers 500 and Stripe retries.
- **The return url** (success and cancel pages) comes from the browser's origin, but only if it is in `ALLOWED_ORIGINS`; otherwise the default `WEB_APP_URL` is used.

## Data model

```mermaid
erDiagram
    ITEMS {
        string id "document id, same as the field"
        string groupId "same for all colors of one product"
        boolean primaryInGroup "one per group, shown in lists"
        string name
        string brand
        string gen "man | woman | child"
        number price
        number sale
        boolean onSale
        array category "[top, group, leaf]"
        string color "hex without #"
        string colorname
        array colors "hex of every variant"
        array image "paths, empty means placeholder"
        map size "XS..XXL: boolean"
        map keywords "word: weight, used by search"
        string description
        array details
    }
    USERS {
        string uid "document id"
        string email
        string displayName
        array favorites "item ids"
        map cart "itemId: quantity"
        timestamp creationDate
    }
    TRANSACTIONS {
        string payment_intent "document id"
        map aAaFastDATA "email, address, items, totals, date"
        map customer_details "email, name"
        string currency
        number amount_total
        string payment_status
        string statusOrder
    }
    USERS ||--o{ TRANSACTIONS : "matched by email"
    ITEMS ||--o{ ITEMS : "variants share groupId"
```

Access is defined in [`firestore.rules`](../firestore.rules):

| Collection | Browser can | Why |
|---|---|---|
| `items` | read; write only the admin | public catalog |
| `users/{uid}` | read own; update only `cart`, `favorites`, `displayName` | a user can't edit anything else about their profile |
| `transactions` | read orders made with their own email; never write | only the server (Admin SDK, which ignores rules) creates orders |

## Front end

The app is Create React App with plain JavaScript. The code that talks to the outside world is kept in a few small layers so components stay simple.

```mermaid
flowchart TB
    Pages["Pages and components<br/>z_homepage, z_site2, checkout, admin"]
    Hooks["hooks/<br/>useAuthListener, useOrderStatus"]
    Redux["redux/<br/>user, products, cart, transactions<br/>(thunks, redux-persist for the cart)"]
    Services["services/<br/>apiClient, paymentApi"]
    Data["firebase/<br/>client, products, users, orders"]
    Demo["firebase/demoData<br/>bundled catalog"]
    Utils["utils/<br/>query, categoryAliases"]

    Pages --> Hooks
    Pages --> Redux
    Pages --> Utils
    Hooks --> Services
    Hooks --> Data
    Redux --> Data
    Pages --> Services
    Data -. "no config / empty / error" .-> Demo
```

| Folder | Responsibility |
|---|---|
| `src/services` | `apiClient` is a fetch wrapper (timeout, JSON, one `ApiError` type, retries for GET only). `paymentApi` has `createCheckoutSession` and `getOrderStatus`. |
| `src/firebase` | The data layer, one file per kind of data: `client` (init), `products` (catalog reads), `users` (profile, cart, favorites), `orders` (history). `utils.js` re-exports them. |
| `src/hooks` | `useAuthListener` syncs Firebase auth and the profile document into Redux. `useOrderStatus` confirms a payment with the backend. |
| `src/redux` | Global state for user, products, cart and transactions; thunks call the data layer. Only the cart is persisted. |
| `src/utils` | `query.js` reads and changes the catalog URL (`gen=man&ctgr=...&brandCat=nike,puma`) without string tricks. `categoryAliases.js` maps menu sections like "Sale" or "New in" to real filters. |
| `src/components` | Shared pieces: `ErrorBoundary`, `NotFound`, `ProductImage` (photo, or a drawn placeholder). |
| `src/config.js` | Every environment variable in one place. |

**Routing and loading.** The home page is in the main bundle; every other route is loaded with `React.lazy` when it is first opened. The admin page and the 1,500 product catalog are separate chunks.

**Filters live in the URL.** The catalog reads its state from the path (`/2/products/gen=man&ctgr=imbracaminte&brandCat=nike&priceCat=100:300`), so every filtered view can be linked, reloaded and used with the back button. Brand, color and size accept several values; price is checked in the browser because Firestore can't combine it with the other constraints in one query.

### Demo mode

`firebase/products.js` falls back to the bundled catalog when Firebase is not configured, the collection is empty, or a request fails or takes longer than 8 seconds. The app has a small filter engine for it (`firebase/demoData.js`) that supports the same operators as the Firestore queries the app builds. Anyone can clone the repo, run `npm start` with no keys, and get a working shop.

## Backend

Three small Netlify functions in `server/netlify-payserver/functions` (plus the AI function that lives with the site). Each one only handles HTTP concerns (CORS, method, size, rate limit) and passes the work to a service module.

```mermaid
flowchart TB
    subgraph functions["functions/ (HTTP)"]
        C[create-checkout-session]
        O[order-status]
        W[webhook]
    end
    subgraph services["lib-*.js (logic)"]
        LC[lib-checkout]
        LO[lib-orders]
        LW[lib-webhook]
        LCOM["lib-common<br/>CORS, origins, rate limit"]
    end
    subgraph adapters["adapters"]
        FB["firebase/utils<br/>Admin SDK"]
        ST["stripe.js"]
    end

    C --> LC
    O --> LO
    W --> LW
    C --> LCOM
    O --> LCOM
    LC --> FB
    LC --> ST
    LO --> ST
    LW --> ST
    LW --> FB
```

- The service modules return `{ status, body }` and know nothing about Netlify, so `server/payserver` (a local Express server) reuses the same files.
- Because Stripe and Firestore are behind two small adapters, the 9 API tests replace them with fakes and need no keys.
- The AI function (`store/netlify/functions/ai.js`) is separate and lives with the site: it checks the origin, allows only two models, limits message count and size, and adds the OpenRouter key on the server.

Endpoints are described in [`openapi.yaml`](./openapi.yaml).

## Decisions and trade-offs

**Firestore, not PostgreSQL.** The data is a few document-shaped collections with simple lookups, and the free tier plus Netlify keeps hosting at zero cost. Postgres would add a hosted database and an API layer to write and secure, for joins and reports the app doesn't need. If stock levels or reporting were added, that is the point to reconsider.

**Stripe hosted Checkout, no Stripe.js in the browser.** The server creates the session and the browser just redirects to its `url`. Card data never touches this app (smallest PCI scope), there is no Stripe.js to be blocked by an ad blocker, and the front end lost two dependencies.

**Admin SDK for the server.** The webhook used to write with the client SDK and no login, which forced `transactions` to be writable by anyone. With the Admin SDK (service account kept in server env vars) the rules can say `write: false` for browsers.

**Prices come from the database.** The browser sends ids and quantities only. The server reads prices from Firestore, rounds to the smallest currency unit, caps quantities and rejects unknown products, so a changed request can't change the price.

**Success page asks the server.** The redirect is only a hint. The cart is emptied after `order-status` confirms `paid`.

**Filters in the URL.** More code in the URL helpers, but links work, the back button works, and there is no filter state to keep in sync with Redux.

**Generated catalog and drawn placeholders.** The project only has hoodie photos. Instead of fake photos, about 1,500 products are generated from the menu taxonomy by `store/scripts/generate-products.js` (seeded, so the output is stable), and products without a photo get an SVG silhouette in their color. It keeps the filters, search and category pages testable with realistic volume.

**Limits I'm aware of**
- The rate limiter is in memory, so it only slows simple abuse on one function instance. A shared store (Redis, Upstash) would be the real fix.
- The front end is JavaScript, not TypeScript, and part of it (the older page components) still has long files and Romanian-named CSS classes from the original version.
- Redux is classic Redux with thunks. Redux Toolkit would remove most of the boilerplate.
- Stock is not tracked; only size availability is.

**What I would do next**
1. Move the front end to TypeScript, starting with `services/` and `firebase/`.
2. Add Playwright end-to-end tests for the checkout with a fake payment API.
3. Track stock and decrement it in the webhook, in a Firestore transaction.
4. Send order emails from the webhook.
5. Replace the in-memory rate limit with a shared store.
