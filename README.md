# LumaCart

LumaCart is a polished ecommerce storefront built from `LumaCart.txt`. It now runs as a dependency-free Node application with a browser storefront, server APIs, file-backed persistence, seeded product data, server-side Paystack payment verification, order history, and deployment configuration.

## Requirements

- Node.js 20 or newer
- Paystack business account and API keys for live checkout

## Run Locally

```bash
npm run dev
```

Development mode enables demo payments with:

```text
ENABLE_DEMO_PAYMENTS=true
```

Open:

```text
http://localhost:5173/
```

## Production Start

```bash
cp .env.example .env
# edit .env with real values
npm start
```

`npm start` runs `NODE_ENV=production node server.js`. Production startup fails unless live Paystack keys, a public HTTPS `APP_URL`, and an absolute mounted `LUMACART_DB_PATH` are configured.

## Environment Variables

See `.env.example`.

Required for production:

- `NODE_ENV=production`
- `HOST=0.0.0.0`
- `APP_URL=https://your-public-domain`
- `PAYSTACK_PUBLIC_KEY=pk_live_...`
- `PAYSTACK_SECRET_KEY=sk_live_...`
- `PAYSTACK_WEBHOOK_SECRET=sk_live_...`
- `LUMACART_DB_PATH=/data/lumacart-db.json`

Optional:

- `PORT` (Railway injects this automatically)
- `LUMACART_TAX_RATE`
- `LUMACART_FREE_DELIVERY_THRESHOLD`
- `LUMACART_DELIVERY_FEE`
- `ENABLE_DEMO_PAYMENTS` for local development only

Do not set `ENABLE_DEMO_PAYMENTS=true` in production. The server rejects that configuration.

## Railway Deployment

This repository includes `railway.json` with:

- Railpack builder
- `npm run check` as the build command
- `npm start` as the production start command
- `/api/health` as the deployment healthcheck

Railway setup:

1. Push this folder to a GitHub repository. Do not commit `.env` or `data/`; `.gitignore` excludes them.
2. In Railway, create a project from the GitHub repository and select the production branch.
3. Add a volume to the LumaCart service with mount path `/data`.
4. In the service Variables tab, add the production variables from `.env.example` with real values. Set `LUMACART_DB_PATH=/data/lumacart-db.json`.
5. Deploy. After Railway gives you a domain, set `APP_URL` to that exact `https://...` URL and redeploy.
6. Confirm `https://your-domain/api/health` returns JSON with `ok: true`, `paymentMode: "live"`, and `persistentStorage: true`.

If you later use a custom domain, update `APP_URL` to the custom HTTPS domain and redeploy before taking orders.

## Product Images and Catalog

The storefront catalog is generated locally from `src/data.js` and `src/productSources.js`. The base catalog uses the public DummyJSON product image dataset, then adds curated Wikimedia Commons supplements for categories that need better coverage, such as baby products, gaming, and computing accessories. The generator keeps 2,540 products distributed across the storefront departments from the category reference: Supermarket, Phones & Tablets, Health & Beauty, Home & Office, Appliances, Electronics, Computing, Fashion, Sporting Goods, Baby Products, Gaming, and Other categories.

Product records are deterministic, not runtime-random. Names, category variants, descriptions, Ghana cedi prices, ratings, stock, delivery estimates, and sale flags are generated consistently from product source data and storefront category rules. Image selection prefers full product gallery images over thumbnails where the source provides them, keeps curated Wikimedia URLs at their known-valid render sizes, and uses a product-specific fallback for broken remote assets.

The UI includes an image fallback for broken remote images, but seeded product records use product-specific image URLs rather than decorative stock art.

## Authentication Rules

Browsing, searching, filtering, and product detail pages are public. Cart, wishlist, checkout, account, saved addresses, order history, and tracking actions are protected. If a guest starts a protected action, the storefront opens the sign-in/register modal and replays the intended action after authentication when possible.

Demo login:

```text
demo@lumacart.test
demo1234
```

## Currency

All storefront prices, cart totals, checkout totals, order totals, discounts, delivery fees, and Paystack transaction amounts use Ghana cedis (`GHS`) and display as `GH₵`. Prices are seeded as GHS catalog amounts; they are not live foreign-exchange conversions.

## Paystack Setup

Configure the Paystack callback URL and webhook URL:

```text
Callback URL: https://your-domain.example/#/payment-return
Webhook URL:  https://your-domain.example/api/paystack/webhook
```

Checkout creates a pending order on the server, initializes a Paystack transaction server-side, redirects the shopper to Paystack, then verifies the returned reference through `/api/payments/verify`. Webhooks also update matching orders and payment records.

## Data and Persistence

The server seeds 2,540 products across the 12 storefront departments into `LUMACART_DB_PATH` on first run or after the seed version changes. Orders, payments, newsletter signups, customers, sessions, and seeded products are stored in that JSON database.

For Railway production, mount a volume at `/data` and set `LUMACART_DB_PATH=/data/lumacart-db.json`. The current file-backed database is suitable for low-traffic early deployment, but it is not a substitute for a transactional database under heavy concurrent order volume.

## Security Notes

- Sessions are issued as HttpOnly cookies and stored in the database as SHA-256 token hashes.
- Production responses include security headers and HSTS.
- Auth, newsletter, checkout, verification, and webhook routes have per-IP rate limits.
- Production mutating browser API requests are checked against the configured HTTPS origin.
- Demo account seeding and demo payments are disabled in production.
- The database file is created with owner-only permissions.

## Verification

```bash
npm run check
```

This checks server and browser JavaScript syntax and verifies that the product seed contains at least 2,500 products.

## Demo Promo

Use promo code:

```text
LUMA10
```
