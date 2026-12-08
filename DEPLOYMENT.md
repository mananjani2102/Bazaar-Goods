# Production Deployment Guide

Step-by-step instructions to deploy Bazaar Goods to Vercel with MongoDB Atlas, Auth.js v5 (Credentials + Google OAuth), a custom domain, and post-deploy verification.

## Table of Contents

- [Step 1: MongoDB Atlas Setup](#step-1-mongodb-atlas-setup)
- [Step 2: Production Database Seed](#step-2-production-database-seed)
- [Step 3: Vercel Project Setup and Environment Variables](#step-3-vercel-project-setup-and-environment-variables)
- [Step 4: Google Cloud OAuth Configuration](#step-4-google-cloud-oauth-configuration)
- [Step 5: Custom Domain Connection (Manual Steps)](#step-5-custom-domain-connection-manual-steps)
- [Step 6: Post-Deploy Smoke Test Checklist](#step-6-post-deploy-smoke-test-checklist)

---

## Step 1: MongoDB Atlas Setup

1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com) and create a new project and cluster (for example, an M0 free tier cluster in a region close to your Vercel deployment region, such as `ap-south-1` for India).
2. Under **Security > Database Access**, click **Add New Database User**:
   - Choose **Password** authentication.
   - Enter a username and generate a strong password (avoid unescaped special characters such as `@`, `:`, `/`, `#`, or `%`, or URL-encode them in the connection string).
   - Assign **Read and write to any database** (or restrict to your target database).
3. Under **Security > Network Access**, click **Add IP Address**:
   - Vercel serverless functions use dynamic outbound IP addresses. Add `0.0.0.0/0` (Allow Access from Anywhere) so Vercel deployments can connect reliably, or configure a MongoDB Atlas IP access integration if your plan supports it.
4. Click **Connect > Drivers** on your cluster, copy the SRV connection string, and include an explicit database name before the query string:

   ```text
   mongodb+srv://<db-user>:<db-password>@<cluster-host>/nextjs-ecommerce-store?retryWrites=true&w=majority
   ```

## Step 2: Production Database Seed

Run `npm run seed` locally once against the production MongoDB Atlas URI so the catalog (`data/product.json`) and initial `ADMIN` account exist before opening the deployed site.

1. Ensure `.env.local` (or a temporary shell environment) points `MONGODB_URI` to your MongoDB Atlas SRV string and sets test admin credentials:

   ```env
   MONGODB_URI=mongodb+srv://<db-user>:<db-password>@<cluster-host>/nextjs-ecommerce-store?retryWrites=true&w=majority
   SEED_ADMIN_NAME=Store Admin
   SEED_ADMIN_EMAIL=admin@example.com
   SEED_ADMIN_PASSWORD=<replace-with-strong-password>
   ```

2. Run the seed script:

   ```bash
   npm run seed
   ```

3. Verify the output prints inserted/updated product counts and total admins (`Total admins: 1` or higher).
4. Optional idempotency check: run `npm run seed` a second time and verify `0 products inserted` with all existing products updated cleanly and no duplicate admin user created.
5. After seeding production, switch local `.env.local` back to your local MongoDB URI (`mongodb://127.0.0.1:27017/nextjs-ecommerce-store`) so local development does not write test data to production.

## Step 3: Vercel Project Setup and Environment Variables

1. Push your repository to GitHub (confirm `.env.local` is ignored by `.gitignore` and never committed).
2. In the [Vercel Dashboard](https://vercel.com), click **Add New > Project** and import your GitHub repository.
3. Keep the default Next.js framework preset (`npm run build` / `.next`).
4. Before or right after the first deploy, open **Project Settings > Environment Variables** and add the following variables for **Production** (and Preview if needed):

   | Variable | Value / Format | Notes |
   | --- | --- | --- |
   | `MONGODB_URI` | `mongodb+srv://...` | Production MongoDB Atlas SRV URI with database name |
   | `AUTH_SECRET` | Output of `openssl rand -base64 32` | Or run `npx auth secret`; must be a unique 32+ byte secret |
   | `AUTH_URL` | `https://<your-project>.vercel.app` | Update to `https://yourdomain.com` after connecting your custom domain |
   | `AUTH_GOOGLE_ID` | `<google-client-id>.apps.googleusercontent.com` | From Google Cloud Console (Step 4) |
   | `AUTH_GOOGLE_SECRET` | `<google-client-secret>` | From Google Cloud Console (Step 4) |
   | `APP_TIMEZONE` | `Asia/Kolkata` | Controls revenue ledger ranges and order timestamps |

   **Note on `SEED_ADMIN_*` variables:** `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, and `SEED_ADMIN_PASSWORD` are read only by `scripts/seed.ts` when you run `npm run seed`. They are not required at runtime in Vercel.

5. Trigger a production deployment from Vercel (or push to `main`).
6. Copy your assigned Vercel production URL (for example, `https://your-project.vercel.app`) for Step 4.

## Step 4: Google Cloud OAuth Configuration

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and select or create your project.
2. Navigate to **APIs & Services > OAuth consent screen**:
   - Select **External** user type, fill in app name (`Bazaar Goods`), support email, and developer contact email.
   - Add scopes `openid`, `email`, and `profile`.
   - While in Testing mode, add test user emails, or publish the consent screen to **In production** so any Google user can sign in.
3. Navigate to **APIs & Services > Credentials > Create Credentials > OAuth client ID**:
   - Choose **Web application**.
   - Under **Authorized JavaScript origins**, add:
     - `http://localhost:3000` (for local development)
     - `https://<your-project>.vercel.app` (initial Vercel deployment)
   - Under **Authorized redirect URIs**, add:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://<your-project>.vercel.app/api/auth/callback/google`
4. Click **Create** and copy the **Client ID** (`AUTH_GOOGLE_ID`) and **Client Secret** (`AUTH_GOOGLE_SECRET`) into Vercel Environment Variables, then redeploy so the runtime receives them.

## Step 5: Custom Domain Connection (Manual Steps)

Once your Vercel deployment is working on `*.vercel.app`, connect your custom domain in this exact order:

1. **Add Domains in Vercel**:
   - Open your Vercel project and go to **Settings > Domains**.
   - Add your apex domain (for example, `yourdomain.com`) and your `www` subdomain (`www.yourdomain.com`).
   - Configure `www.yourdomain.com` to redirect to `yourdomain.com` (or vice versa, matching your canonical `AUTH_URL`).
2. **Configure DNS Records at Your Domain Registrar**:
   - For the **apex domain (`@` / `yourdomain.com`)**: add an **`A`** record pointing to the exact Vercel IP address displayed in your Vercel Domains panel (commonly `76.76.21.21`, or the project-specific IP shown by Vercel).
   - For the **`www` subdomain (`www`)**: add a **`CNAME`** record pointing to `cname.vercel-dns.com` (or the project-specific CNAME target displayed by Vercel).
   - Remove conflicting `A`, `AAAA`, or `CNAME` records for `@` and `www`.
3. **Verify DNS and SSL Provisioning**:
   - Wait for DNS propagation (usually 5 to 30 minutes).
   - Confirm Vercel shows **Valid Configuration** and provisions an SSL/TLS certificate automatically.
   - Visit `http://yourdomain.com` and verify it redirects cleanly to `https://yourdomain.com` with a valid HTTPS padlock.
4. **Update `AUTH_URL` in Vercel and Redeploy**:
   - Go to **Vercel Project Settings > Environment Variables**.
   - Edit `AUTH_URL` from `https://<your-project>.vercel.app` to `https://yourdomain.com` (no trailing slash).
   - Trigger a fresh **Production Redeploy** in Vercel (**Deployments > Redeploy**) so Auth.js, `sitemap.xml`, `robots.txt`, and `metadataBase` use the new canonical domain.
5. **Update Google Cloud OAuth Credentials**:
   - Open **Google Cloud Console > APIs & Services > Credentials** and edit your Web OAuth 2.0 Client ID.
   - Add `https://yourdomain.com` to **Authorized JavaScript origins**.
   - Add `https://yourdomain.com/api/auth/callback/google` to **Authorized redirect URIs**.
   - If you keep `www` as canonical instead, use `https://www.yourdomain.com` in both `AUTH_URL` and Google OAuth settings.
   - Click **Save** and wait 2 to 5 minutes for Google OAuth changes to propagate.

## Step 6: Post-Deploy Smoke Test Checklist

Run through every check on your live production URL (`https://yourdomain.com` or `https://<your-project>.vercel.app`):

### Public Routes, SEO, and Assets

- [ ] `/` loads with seeded products, categories, and zero broken images or layout shifts.
- [ ] `/products` filtering (search, category, brand, price range, sort) and pagination work via URL parameters.
- [ ] `/categories` and nested `/categories/<category>/<subcategory>` routes resolve properly.
- [ ] `/privacy`, `/terms`, `/about`, and `/contact` render cleanly; replace bracketed owner placeholders (`[Business Name]`, `[Contact Email]`, `[Business Address]`, `[Support Phone]`, `[Support Hours]`, `[Effective Date]`, `[Jurisdiction / Governing Law]`) before commercial use.
- [ ] `/robots.txt` returns valid rules pointing `Sitemap:` to your canonical domain.
- [ ] `/sitemap.xml` returns public storefront, category, and product URLs using your canonical `AUTH_URL`.
- [ ] Browser tab favicon (`/favicon.ico`, `/icon`) and Apple touch icon (`/apple-icon`) appear without 404 errors.
- [ ] Visiting a non-existent URL (for example, `/does-not-exist`) renders the custom `404` page.

### Authentication and Cart Sync

- [ ] Guest user can add/update items in cart (`localStorage`), reload the page, and retain cart items.
- [ ] Credentials registration (`/register`) and login (`/login`) succeed; guest cart merges into MongoDB automatically on login.
- [ ] Google sign-in (`/login` -> Continue with Google) completes the OAuth callback on `/api/auth/callback/google` and creates or links the user session.
- [ ] Signing out clears the local cart state while retaining the database cart for the next login.

### Checkout, Orders, and Admin Operations

- [ ] Checkout (`/checkout`) validates shipping fields, creates a Cash on Delivery (`COD`) order, decrements product stock, and redirects to `/orders/<id>/success`.
- [ ] Order details (`/orders/<id>`) show status timeline, allow user cancellation when `PENDING` or `CONFIRMED`, and enforce the 7-day return window on `DELIVERED` orders.
- [ ] Signing in with the seeded `ADMIN` account grants access to `/admin`, while a regular `USER` account sees Access Denied / redirect protection.
- [ ] `/admin` renders order pipeline counts, `RevenueEntry` cards (Today, Yesterday, This Week, Last Week) in `APP_TIMEZONE`, recent orders, and low-stock products.
- [ ] Transitioning an order to `DELIVERED` updates Today/This Week revenue; transitioning `RETURN_REQUESTED` to `RETURNED` restores stock and records a negative `REFUND` ledger entry.
- [ ] Creating, editing, or deleting a product in `/admin/products` updates the live storefront immediately via cache revalidation.
- [ ] Browser DevTools Console and Network tabs show zero uncaught runtime errors, zero React hydration warnings, and zero failed asset requests.
