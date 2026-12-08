# Bazaar Goods

Full-stack Next.js e-commerce application with two distinct interfaces: a customer-facing Storefront and a dense, table-first Admin Panel, operating with Cash on Delivery (COD) fulfillment and MongoDB persistence.

Live Deployed URL: `[Add Vercel Production URL here]`

## Table of Contents

- [Project Overview](#project-overview)
- [Feature List](#feature-list)
- [Technology Stack](#technology-stack)
- [Local Setup and Seeding](#local-setup-and-seeding)
- [Test Admin Account Instructions](#test-admin-account-instructions)
- [Order Status Transition Table](#order-status-transition-table)
- [Revenue Ledger Rules](#revenue-ledger-rules)
- [State Management Architecture](#state-management-architecture)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Deployment](#deployment)

## Project Overview

Bazaar Goods is built with the Next.js App Router, React 19, TypeScript (strict mode), Mongoose, Auth.js v5, and Zustand. All prices are in Indian Rupees (INR), and orders are placed strictly via Cash on Delivery (`COD`) with server-computed totals, shipping fees (free for orders at or above INR 999, flat INR 49 below), and atomic stock reservation.

The application separates customer shopping flows from administrative operations:

- **Storefront (`/`, `/products`, `/categories`, `/cart`, `/checkout`, `/orders`)**: Catalog browsing, server-side filtering, guest and authenticated cart synchronization, COD checkout, order timeline tracking, and verified-buyer reviews.
- **Admin Panel (`/admin`, `/admin/orders`, `/admin/products`)**: Role-gated operations dashboard with MongoDB aggregation metrics, `RevenueEntry` ledger reporting, order transition workflows, and product inventory management.

## Feature List

### Storefront (User Side)

- **Home (`/`)**: Displays store catalog summary, top categories, featured items, and new arrivals cached with 60-second ISR (`use cache` and `cacheLife`).
- **Products (`/products`)**: Server-side filtering by search query, category, subcategory, brand, and price range (`minPrice`, `maxPrice`), with sorting (`newest`, `price-asc`, `price-desc`, `rating`) and URL-driven pagination.
- **Nested Categories (`/categories`, `/categories/[...slug]`)**: Dynamic category and subcategory browsing resolved from active catalog facets.
- **Product Details (`/products/[id]`)**: Variant selectors, live stock status badges, add-to-cart and wishlist controls, plus streamed React `Suspense` sections for verified-buyer reviews and related products.
- **Cart (`/cart`)**: Guest `localStorage` cart via Zustand (`store-cart-v1`) that automatically merges into MongoDB on login and uses MongoDB as the source of truth while signed in.
- **Wishlist (`/wishlist`)**: Persistent saved product IDs in Zustand (`store-wishlist-v1`) hydrated against live catalog data via `/api/products/batch`.
- **Checkout (`/checkout`)**: Protected route using React Hook Form and Zod validation for shipping details, COD-only fulfillment, server-authoritative pricing, and atomic conditional stock decrement (`stock >= quantity`).
- **My Orders (`/orders`) & Order Details (`/orders/[id]`)**: Filterable order list, chronological status history timeline, user cancellation (`PENDING` or `CONFIRMED` with a required reason), and 7-day return request submission (`DELIVERED` to `RETURN_REQUESTED` with a required reason).
- **Verified-Buyer Reviews**: Customers can submit, edit, or delete reviews only for products present in their own `DELIVERED` orders, updating product ratings on the server.
- **Legal, Support, and SEO Pages**: `/about`, `/contact`, `/privacy`, `/terms`, `robots.txt`, `sitemap.xml`, custom `404` pages, and App Router `favicon.ico`, `icon.tsx`, and `apple-icon.tsx`.

### Admin Panel (Admin Side)

- **Dashboard (`/admin`)**:
  - `RevenueEntry` ledger cards for Today, Yesterday, This Week (Monday start), and Last Week computed via a single MongoDB `$facet` aggregation pipeline.
  - Order pipeline summary counts (Total, Pending, In Progress, Delivered, Cancelled/Rejected, Return Requested), total active products, and total customer accounts.
  - Recent orders table and low-stock inventory table (`isActive: true` and `stock <= 5`).
- **Admin Orders Management (`/admin/orders`, `/admin/orders/[id]`)**:
  - Defaults to the `PENDING` tab, with tabs for individual statuses, search by `orderNumber` or customer `email`, and pagination.
  - Order detail page exposes only allowed transitions for `ADMIN` from `src/lib/order-status.ts`, enforcing written reasons where required and atomic status guards.
- **Admin Products CRUD (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)**:
  - Searchable, filterable, paginated product table.
  - Create and edit forms with Zod validation and variant management.
  - Safe deletion: deletes unused products outright, or soft-deletes (`isActive: false`) products referenced by any order so historical orders stay intact.
  - On-demand storefront cache invalidation using `revalidatePath` and `updateTag`.

## Technology Stack

| Layer | Package / Tool | Version (from `package.json`) | Purpose |
| --- | --- | --- | --- |
| Framework | `next` | `16.4.6` | App Router, Server Components, Server Actions, Route Handlers, Cache Components |
| UI Runtime | `react`, `react-dom` | `19.3.0` | Server and Client Component rendering, `Suspense` streaming |
| Language | `typescript` | `^5` | Strict static typing (`noImplicitAny`, no `any`) |
| Styling | `tailwindcss`, `@tailwindcss/turbopack` | `4.3.3` | Utility styling on a 4px grid with flat neutral surfaces |
| Database & ODM | `mongoose` | `^9.13.1` | MongoDB schemas, atomic updates, aggregation pipelines, unique indexes |
| Authentication | `next-auth` (Auth.js v5) | `^5.0.0-beta.32` | JWT sessions, Credentials (bcrypt) and Google OAuth providers |
| Client State | `zustand` | `^5.1.0` | Persisted guest cart and wishlist stores |
| Forms & Validation | `react-hook-form`, `@hookform/resolvers`, `zod` | `^7.92.0`, `^7.0.9`, `^4.6.7` | Client form state and shared client/server validation schemas |
| Password Hashing | `bcryptjs` | `^3.0.3` | Password hashing for Credentials accounts and admin seeding |
| Icons | `lucide-react` | `^1.83.0` | Accessible UI icon set |
| Tooling | `tsx`, `dotenv`, `eslint` | `^4.23.15`, `^18.0.10`, `^9` | Database seeding script execution and linting |

**Intentionally Excluded Dependencies:** TanStack Query, Redux Toolkit, Prisma, Drizzle, and any payment gateway SDKs are excluded by project architecture. Data fetching relies on Next.js Server Components, Server Actions, and Route Handlers; persistence relies on Mongoose; fulfillment is Cash on Delivery only.

## Local Setup and Seeding

### Prerequisites

- **Node.js**: v20 or newer (matching `@types/node` `^20`)
- **MongoDB**: Local MongoDB instance (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas cluster

### Installation Steps

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` (never commit `.env.local` to Git):

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Fill in all required values in `.env.local` (see the environment variables table below).

4. Seed the catalog (`data/product.json`) and initial admin account:

   ```bash
   npm run seed
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

### Environment Variables

All required variables are documented in `.env.example`:

| Variable | Required | Default / Example | Description |
| --- | --- | --- | --- |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/nextjs-ecommerce-store` | MongoDB connection string for local MongoDB or MongoDB Atlas |
| `AUTH_SECRET` | Yes | Generate via `npx auth secret` or `openssl rand -base64 32` | Secret used by Auth.js v5 to sign and encrypt session JWTs |
| `AUTH_URL` | Yes | `http://localhost:3000` | Canonical application origin used by Auth.js, `sitemap.xml`, `robots.txt`, and `metadataBase` |
| `AUTH_GOOGLE_ID` | For Google login | `replace-with-google-client-id` | Google OAuth 2.0 Client ID from Google Cloud Console |
| `AUTH_GOOGLE_SECRET` | For Google login | `replace-with-google-client-secret` | Google OAuth 2.0 Client Secret from Google Cloud Console |
| `SEED_ADMIN_NAME` | For `npm run seed` | `Store Admin` | Display name for the seeded admin account |
| `SEED_ADMIN_EMAIL` | For `npm run seed` | `admin@example.com` | Email address for the seeded admin account (normalized to lowercase) |
| `SEED_ADMIN_PASSWORD` | For `npm run seed` | `replace-with-strong-password` | Password for the seeded admin account (hashed with bcrypt cost 12) |
| `APP_TIMEZONE` | Optional | `Asia/Kolkata` | IANA timezone used for order numbers, timestamps, and admin revenue date ranges |

No secrets are exposed via `NEXT_PUBLIC_` variables.

## Test Admin Account Instructions

The seed script (`scripts/seed.ts`) is idempotent and reads admin credentials strictly from environment variables in `.env.local`:

- `SEED_ADMIN_NAME`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`

When you run `npm run seed`:

1. All products in `data/product.json` are upserted by `sourceId`.
2. A single user with `role: 'ADMIN'` is upserted by `email` with the bcrypt-hashed password from `SEED_ADMIN_PASSWORD`.
3. No fake customer accounts, orders, or reviews are created.

For local evaluation or grading, configure a non-personal test admin in `.env.local` before running `npm run seed`:

```env
SEED_ADMIN_NAME=Store Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=ChangeMe123!Strong
```

Sign in at `/login` using those credentials, then open `/admin`. Never commit personal passwords or `.env.local` to version control.

## Order Status Transition Table

All order status transitions are governed by a single server-side state machine in `src/lib/order-status.ts` and executed atomically in `src/lib/services/order.service.ts` (`Order.findOneAndUpdate` matching `{ _id, status: currentStatus }`).

### Stock Reservation and Restoration Rules

- **Checkout (`placeOrder`)**: Stock is decremented atomically per item using `Product.findOneAndUpdate({ _id, isActive: true, stock: { $gte: quantity } }, { $inc: { stock: -quantity } })`. If any item fails, previously decremented items in the order are rolled back immediately.
- **Restoring Stock**: Stock is automatically restored (`$inc: { stock: quantity }`) only when an order transitions to `CANCELLED`, `REJECTED`, or `RETURNED`.

### Transition Matrix

| From Status | To Status | Allowed Actors | Reason Required (5 to 500 chars) | Extra Conditions & Side Effects |
| --- | --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | `ADMIN` | No | Advances order to confirmed |
| `PENDING` | `REJECTED` | `ADMIN` | Yes | Restores ordered item stock |
| `PENDING` | `CANCELLED` | `USER`, `ADMIN` | Yes | Restores ordered item stock (`USER` must own the order) |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | Marks order as shipped |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes | Restores ordered item stock |
| `CONFIRMED` | `CANCELLED` | `USER`, `ADMIN` | Yes | Restores ordered item stock (`USER` must own the order) |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | Sets `deliveredAt` timestamp; records `RevenueEntry` (`SALE`, `+total`) |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` | Yes | Must be within `7` days (`RETURN_WINDOW_DAYS`) of `deliveredAt` |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | Yes | Restores ordered item stock; records `RevenueEntry` (`REFUND`, `-total`) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes | Closes return request without refund or stock change |

### Terminal Statuses

Orders in the following statuses have no outgoing transitions and cannot be changed further:

- `CANCELLED`
- `REJECTED`
- `RETURNED`
- `RETURN_REJECTED`

## Revenue Ledger Rules

Financial reporting on the Admin Dashboard is backed by the `RevenueEntry` collection (`src/models/RevenueEntry.ts`) rather than scanning or summing raw orders with arbitrary statuses.

- **Ledger Entry Types**:
  - `SALE` (`+order.total`): Created when an order transitions to `DELIVERED`.
  - `REFUND` (`-order.total`): Created when an order transitions to `RETURNED`.
- **Idempotency / Duplicate Protection**: `RevenueEntry` defines a unique compound index `{ order: 1, type: 1 }`, preventing duplicate `SALE` or `REFUND` entries for the same order.
- **Non-Revenue Statuses**: `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`, `RETURN_REQUESTED`, and `RETURN_REJECTED` do not create any `RevenueEntry` records.
- **Timezone and Week Start**: All date boundaries are computed in `APP_TIMEZONE` (default `Asia/Kolkata`, configured in `src/lib/config.ts`), with weeks starting on **Monday** (`src/lib/date-ranges.ts`).
- **Dashboard Revenue Windows (`src/lib/services/stats.service.ts`)**:
  - **Today**: Local midnight (`00:00:00.000`) of the current date in `APP_TIMEZONE` through the current timestamp (`$gte todayStart, $lte now`).
  - **Yesterday**: Local midnight of the previous calendar day up to today's local midnight (`$gte yesterdayStart, $lt todayStart`).
  - **This Week**: Local midnight of the current week's Monday in `APP_TIMEZONE` through the current timestamp (`$gte thisWeekMondayStart, $lte now`).
  - **Last Week**: Local midnight of the previous week's Monday up to this week's Monday local midnight (`$gte lastWeekMondayStart, $lt thisWeekMondayStart`).

## State Management Architecture

### Why Zustand (with `persist`) Is Used for Cart and Wishlist

- The shopping cart (`src/lib/stores/cart.store.ts`, storage key `store-cart-v1`) and wishlist (`src/lib/stores/wishlist.store.ts`, storage key `store-wishlist-v1`) represent client-accessible shopping selections that must persist across page reloads for guest visitors and update immediately across header badges, product cards, and the cart drawer/page without full-page reloads.
- Zustand provides minimal boilerplate, selector-based subscriptions so unrelated components do not re-render, and built-in `persist` middleware backed by `localStorage`.

### Why Local UI State Stays Out of Global Stores

- Ephemeral UI state such as modals, confirmation dialogs, form inputs (managed by React Hook Form), loading indicators, and active variant selections live inside local component state (`useState` / `useReducer`).
- Catalog filters, search terms, sort selections, and pagination pages live in URL search parameters (`searchParams`) so links are shareable, bookmarkable, and rendered directly by Server Components.

### Why No React Context Provider Is Needed (and Hydration Safety)

- Zustand stores live outside the React component tree as module singletons, so components read slices directly via `useCartStore` and `useWishlistStore` without wrapping `layout.tsx` in extra state providers.
- To avoid Next.js SSR hydration mismatches, `src/lib/stores/persist-storage.ts` defines `createSafeClientJsonStorage`, which skips `window.localStorage` during SSR, and both stores expose a `hasHydrated` flag flipped inside `onRehydrateStorage`. Components gate persisted counts and lists on `hasHydrated` before rendering browser-only values.

### Why Backend Data Is Not Stored as Source of Truth in Zustand

- Products, categories, orders, reviews, and admin analytics are never cached as canonical truth inside Zustand.
- Storefront catalog pages read via Server Components and Next.js Cache Components (`src/lib/storefront-cache.ts`, 60-second ISR with `cacheTag`), invalidated on demand via `revalidatePath` and `updateTag` whenever products are mutated or orders change stock.
- Protected account and admin views fetch fresh data per request on the server (`connection()` / dynamic Server Components) or via authenticated Server Actions and Route Handlers.

### Cart Sync Architecture (`localStorage` + MongoDB)

Guest and authenticated carts are coordinated by `src/components/cart/CartSyncManager.tsx`, `src/lib/cart-sync.ts`, `src/app/api/cart/route.ts`, `src/actions/cart.actions.ts`, and `src/lib/services/cart.service.ts`:

1. **Guest Browsing**: While signed out, `localStorage` (`store-cart-v1`) acts as the guest cart.
2. **Login Merge (At Any Time)**: Once Zustand hydrates and Auth.js reports an authenticated `user.id`, `CartSyncManager` runs `syncSessionCart`. If the user has not yet been synced in this browser session (`store-cart-synced-user`), it calls `PUT /api/cart` with `mode: 'merge'` (equivalent Server Action: `syncGuestCartAction`). The server combines guest items with any saved MongoDB `Cart` items by `productId + variant`, fetches live product prices and stock, removes inactive or out-of-stock products, clamps quantities to available stock, and returns the reconciled cart plus any stock warnings.
3. **Authenticated Source of Truth**: While logged in, MongoDB (`Cart`) is the source of truth. Mutations through `useCartActions()` update Zustand immediately for responsive UI and sequentially persist the full cart via `PUT /api/cart` (`mode: 'replace'`), reconciling Zustand with the server's validated response. Checkout waits for pending cart syncs (`waitForPendingCartSync`) before placing the order from the database cart.
4. **Logout Cleanup**: Signing out dispatches `AUTH_LOGOUT_EVENT`, triggering `clearLocalCartOnLogout()`, which clears the local Zustand cart and `store-cart-synced-user` marker while leaving the user's persisted MongoDB cart intact for their next sign-in.

## Project Structure

```text
scripts/
  seed.ts                        # Idempotent catalog + admin seed script
data/
  product.json                   # Product catalog dataset (INR pricing)
src/
  auth.ts                        # Auth.js v5 config (Credentials + Google)
  proxy.ts                       # Auth and admin route guard proxy
  actions/                       # Server Actions (auth, cart, order, product, review)
  app/
    (store)/                     # Public storefront routes (/, /products, /categories, /cart, legal)
    (auth)/                      # /login, /register
    (account)/                   # Protected user routes (/account, /wishlist, /checkout, /orders)
    admin/                       # Protected admin routes (/admin, /admin/orders, /admin/products)
    api/                         # Route Handlers (/api/auth, /api/cart, /api/orders, /api/products, /api/admin/stats)
    apple-icon.tsx               # App Router Apple touch icon
    icon.tsx                     # App Router PNG icon
    favicon.ico                  # App Router favicon
    robots.ts                    # Dynamic robots.txt
    sitemap.ts                   # Dynamic sitemap.xml
    not-found.tsx                # Custom 404 page
  components/                    # UI, storefront, cart, orders, review, and admin components
  lib/
    config.ts                    # APP_TIMEZONE, RETURN_WINDOW_DAYS, shipping fees, INR formatter
    date-ranges.ts               # Timezone-safe date range calculations (Monday start)
    order-status.ts              # Order transition state machine and status metadata
    cart-sync.ts                 # Client-to-DB cart merge and sequential mutation queue
    storefront-cache.ts          # 60s ISR cached catalog queries
    services/                    # Business logic layer (cart, order, product, review, stats)
    stores/                      # Zustand stores (cart.store.ts, wishlist.store.ts, persist-storage.ts)
    validations/                 # Shared Zod schemas
  models/                        # Mongoose models (User, Product, Cart, Order, RevenueEntry, Review)
```

## Screenshots

Save final verification screenshots under `docs/screenshots/` using the filenames below before submission.

### Capture Checklist

- [ ] `docs/screenshots/01-storefront-home.png` - Storefront Home (desktop)
- [ ] `docs/screenshots/02-products-filters.png` - Products Page with sidebar filters
- [ ] `docs/screenshots/03-product-detail.png` - Product Detail Page with variants and verified reviews
- [ ] `docs/screenshots/04-cart-checkout.png` - Cart Page and Checkout Form (Cash on Delivery)
- [ ] `docs/screenshots/05-order-details.png` - User Order Details with Status Timeline and Cancel/Return controls
- [ ] `docs/screenshots/06-admin-dashboard.png` - Admin Dashboard (Order stats, Revenue cards, and Low stock)
- [ ] `docs/screenshots/07-admin-orders.png` - Admin Orders Management (Pending tab and Allowed-transition detail view)
- [ ] `docs/screenshots/08-admin-products.png` - Admin Products Table and Add/Edit Product Form

### Screenshot Previews

1. **Storefront Home (desktop)**
   ![Storefront Home](docs/screenshots/01-storefront-home.png)
2. **Products Page with sidebar filters**
   ![Products Page with sidebar filters](docs/screenshots/02-products-filters.png)
3. **Product Detail Page with variants and verified reviews**
   ![Product Detail Page](docs/screenshots/03-product-detail.png)
4. **Cart Page and Checkout Form (Cash on Delivery)**
   ![Cart and Checkout](docs/screenshots/04-cart-checkout.png)
5. **User Order Details with Status Timeline and Cancel/Return controls**
   ![User Order Details](docs/screenshots/05-order-details.png)
6. **Admin Dashboard (Order stats, Revenue cards, and Low stock)**
   ![Admin Dashboard](docs/screenshots/06-admin-dashboard.png)
7. **Admin Orders Management (Pending tab and Allowed-transition detail view)**
   ![Admin Orders Management](docs/screenshots/07-admin-orders.png)
8. **Admin Products Table and Add/Edit Product Form**
   ![Admin Products Management](docs/screenshots/08-admin-products.png)

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete step-by-step production deployment guide covering MongoDB Atlas, production seeding, Vercel environment variables, Google Cloud OAuth redirect URIs, custom domain DNS configuration, and post-deploy verification.
