# Kiln & Co. — full-stack ceramics shop

A concept online store for a small pottery studio. It is a real full-stack app, not a static page: products, carts and orders live in a database, prices are always calculated on the server, payments go through Stripe, and the studio manages everything from a password-protected admin panel.

**Stack:** Next.js 16 (App Router, Server Components, Server Actions, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · SQLite / Turso with Drizzle ORM · Stripe Checkout · Zod · JWT sessions (jose) · Vitest

## What it does

**Shop**
- Catalogue with filters by collection and glaze, search and sorting, all kept in the URL so links can be shared.
- Product pages are pre-rendered at build time and refreshed when the studio edits a product.
- Glaze picker that recolours the hand-drawn SVG illustration of each piece.
- Cart stored in the database and tied to an http-only cookie, so it survives reloads.
- Stock limits, promo code `KILN10`, free shipping from $80, standard and express delivery.
- Checkout with server-side validation and clear field errors. Works even with JavaScript turned off.
- Stripe Checkout in test mode, confirmed on return and by webhook. Without Stripe keys the shop runs a demo checkout.
- Light and dark themes.

**Studio admin** (`/admin`)
- Sign-in with a signed session cookie. A proxy guards every admin route, and every admin action checks the session again.
- Dashboard: revenue, paid orders, average order, pieces sold, a 14-day revenue chart, best sellers and low-stock alerts.
- Edit products: name, price, stock, badge, description and visibility. Changes show in the shop at once.
- Orders list with status changes (pending, paid, shipped, cancelled).

## Run it locally

```bash
npm install
npm run db:setup     # creates ./data/kiln.db, 12 products and sample orders
npm run dev
```

Open http://localhost:3000. The admin panel is at http://localhost:3000/admin, demo password `kiln-demo`.

Other commands:

```bash
npm test             # unit tests for pricing, validation and filters
npm run typecheck
npm run lint
npm run build        # runs migrations and seed first, then builds
npm run db:seed -- --force   # reset products and sample orders
```

## Environment variables

Copy `.env.example` to `.env.local`. Everything is optional for local use.

| Variable | What it does |
|---|---|
| `DATABASE_URL`, `DATABASE_AUTH_TOKEN` | Turso database. Empty means a local SQLite file. |
| `ADMIN_PASSWORD` | Admin password. Empty means the demo password `kiln-demo`. |
| `AUTH_SECRET` | Long random string that signs admin sessions. Set it in production. |
| `STRIPE_SECRET_KEY` | Stripe **test** secret key. Empty means demo checkout. |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of the webhook pointing to `/api/stripe/webhook`. |
| `NEXT_PUBLIC_SITE_URL` | Public address of the site, used for Stripe return links. |

Stripe test card: `4242 4242 4242 4242`, any future date, any CVC.

## Deploy

The shop runs on [Vercel](https://vercel.com) with a [Turso](https://turso.tech) database. Both have free plans.

1. In Turso, create a database and copy its URL (`libsql://...`) and an auth token.
2. In Vercel, import this repository. Next.js is detected on its own.
3. Before the first deploy, add these environment variables:
   - `DATABASE_URL` and `DATABASE_AUTH_TOKEN` from Turso (required on Vercel: the build stops without them)
   - `AUTH_SECRET`: a long random string, for example from `openssl rand -base64 32`
   - `ADMIN_PASSWORD`: optional, otherwise the demo password `kiln-demo` is used
4. Deploy. The build applies the migrations and adds the starter products and sample orders once. Later deploys keep the data.
5. Optional: add the Stripe test keys, and in the Stripe dashboard (test mode) add a webhook to `https://<your-site>/api/stripe/webhook` for `checkout.session.completed`.

To reset the demo data, run `DATABASE_URL=... DATABASE_AUTH_TOKEN=... npx tsx scripts/seed.mts --force`.

## Project structure

```
src/
  app/                 routes: shop, product, cart, checkout, order, admin, api/stripe
  app/actions/         server actions: cart, checkout, admin
  components/          UI pieces, including the SVG product art
  db/                  Drizzle schema, client and seed data
  lib/                 pricing, cart, products, orders, auth, Stripe, validation
  proxy.ts             protects /admin
drizzle/               SQL migrations
scripts/               migrate and seed
tests/                 Vitest unit tests
```

All products, names and orders are fictional. Made by Dima, a web developer from Kyiv.
