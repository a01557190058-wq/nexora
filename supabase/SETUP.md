# Supabase setup — NEXORA (Phases 3–4)

The app queries Supabase when `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`
are set, and falls back to the local catalogue (`src/data/catalog.ts`) until
then. Enabling the live database takes ~3 minutes:

## 1. Create the project

1. Go to [supabase.com](https://supabase.com) → **New project** (name: `nexora`).
2. Wait for provisioning, then open **Project Settings → API** and copy:
   - **Project URL**
   - **anon public** key

## 2. Create tables + RLS

1. In the dashboard go to **SQL Editor → New query**.
2. Paste the contents of [`schema.sql`](./schema.sql) and **Run**.
   This creates: `profiles`, `categories`, `products`, `product_reviews`,
   `cart_items`, `wishlist_items`, `orders`, `order_items` — with Row Level
   Security (public read on active catalogue; cart/wishlist/orders private
   to their owner) plus indexes and an auto-profile trigger on signup.
3. Then paste [`admin_migration.sql`](./admin_migration.sql) and **Run**
   (Phase 5): `user_roles` + `is_admin()`, `discount_codes`,
   `store_settings`, the public `product-images` storage bucket, and admin
   RLS policies on products/categories/orders/profiles/shipping rates.
   To make yourself an admin:
   `insert into public.user_roles (user_id, role) values ('<your-auth-user-uuid>', 'admin')
   on conflict (user_id) do update set role = 'admin';`
4. Then paste [`checkout_migration.sql`](./checkout_migration.sql) and **Run**
   (Phase 4): `shipping_rates` (all 27 governorates seeded), `addresses`,
   `orders.order_number`/`customer_email`, guest-checkout policies, and the
   atomic `create_order()` RPC (stock validation + decrement in one transaction).

## 3. Seed the catalogue

1. **SQL Editor → New query**, paste [`seed.sql`](./seed.sql), **Run**.
   Idempotent for categories/products (upsert by slug); reviews are
   refreshed for seeded products. Regenerate after editing local data with:

   ```bash
   node scripts/generate-seed.mjs
   ```

## 4. Add keys locally

Copy `.env.example` to `.env.local` in the project root:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-public-key>
VITE_SITE_URL=http://localhost:5173
```

Restart `npm run dev`. The catalogue, reviews, auth, cart sync and wishlist
now run against the database. (If the live fetch fails — e.g. tables not
created yet — pages show a red error banner with **Retry** and keep serving
the local catalogue so the storefront never blanks.)

## 5. Payments & confirmation email (Edge Functions)

Secret keys never ship in frontend code — they live in Edge Function secrets:

```bash
supabase functions deploy create-payment
supabase functions deploy send-order-confirmation

# In Dashboard → Edge Functions → Secrets (or `supabase secrets set …`):
SITE_URL=https://yourstore.com
PAYMOB_SECRET_KEY=sk_…            # primary provider
PAYMOB_PAYMENT_METHOD_IDS=card,walnut
STRIPE_SECRET_KEY=sk_live_…       # fallback if Paymob fails/is unset
RESEND_API_KEY=re_…               # order confirmation emails
ORDER_FROM_EMAIL=orders@nexora.eg # verified Resend domain
```

Checkout flow: COD orders are created via the `create_order` RPC (status
`pending`); online orders are created as `pending_payment`, then
`create-payment` returns a hosted Paymob/Stripe redirect URL. If no provider
secrets are set, checkout gracefully shows the payment-failed panel with
**Retry** and **Complete with Cash on Delivery** options. The confirmation
email function no-ops safely until `RESEND_API_KEY` is set.

Also enable **Authentication → URL Configuration** redirect allow-list entries
for `http://localhost:5173/**` (covers email verification + password reset
links landing on `/login` and `/reset-password`).

## Notes

- **Auth**: email/password works out of the box. Google OAuth additionally
  needs the provider enabled in **Authentication → Providers** with a
  Google client ID/secret and redirect URL `http://localhost:5173/`.
- **Discount codes** live in the `discount_codes` table (percent/fixed,
  window, usage limit) managed from `/admin/discounts`; usage increments
  atomically via `increment_discount_usage()` at order placement.
  `NEXORA10`/`WELCOME15` seed the defaults.
- **Guest carts** live in `localStorage`; on login they're merged into
  `cart_items` (quantities summed, capped at stock) and the local copy cleared.
- **Shipping**: fees come from the `shipping_rates` table per governorate;
  orders ≥ EGP 500 (after discount) ship free. `src/lib/shipping.ts` mirrors
  the same rates as the offline fallback.
- **Paid-order webhooks**: the payment Edge Function redirects back to
  `/checkout/result?payment=success|failed&order=NX-…`. For production,
  point Paymob/Stripe webhooks at a function that marks the order
  `confirmed` (and `send-order-confirmation` is already invoked by the
  success page).

## Manual setup checklist (go-live)

- [ ] **Supabase project**: create project → run `schema.sql`, then
  `checkout_migration.sql`, then `admin_migration.sql`, then `seed.sql`
  (SQL Editor → New query, in that order).
- [ ] **Env keys**: `.env.local` with `VITE_SUPABASE_URL` +
  `VITE_SUPABASE_ANON_KEY` (anon key only — never the service_role key in
  frontend code), production `VITE_SITE_URL`, `VITE_WHATSAPP_NUMBER`
  (real store number), optional `VITE_GA_MEASUREMENT_ID` / `VITE_META_PIXEL_ID`.
- [ ] **Admin grant**: insert your auth user into `user_roles` with
  `role='admin'` (see step 2) — `/admin` stays locked until you do.
- [ ] **Auth settings**: redirect allow-list for your domain
  (`https://yourstore.com/**`); enable Google provider + OAuth credentials
  if used; confirm built-in email rate limits, and enable CAPTCHA
  (hCaptcha/Turnstile) in Auth settings for production abuse protection.
- [ ] **Payments**: Paymob account + `PAYMOB_SECRET_KEY` /
  `PAYMOB_PAYMENT_METHOD_IDS` secrets, Stripe fallback key, deploy
  `create-payment`, and wire provider webhooks to mark orders paid.
- [ ] **Email provider**: Resend account + verified domain →
  `RESEND_API_KEY` / `ORDER_FROM_EMAIL`, deploy `send-order-confirmation`.
  (Auth emails — verification/reset — use Supabase SMTP unless you plug in
  a custom SMTP provider in Auth settings.)
- [ ] **Domain & SEO**: point DNS to hosting, set `VITE_SITE_URL` to the
  production origin, regenerate `public/sitemap.xml` + update the
  `Sitemap:` line in `public/robots.txt` to the real domain, verify the
  property in Google Search Console and submit the sitemap.
- [ ] **After keys are live**: the demo banners/badges disappear
  automatically (local fallback is only used while keys are absent or a
  live query fails, and the error banner says so).
