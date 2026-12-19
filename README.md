# NEXORA — نكسورا

Professional, mobile-first e-commerce storefront for Egypt (EGP).
**Phase 1:** design system, global layout, routing, i18n/RTL, theme, cart shell, Supabase scaffolding.
**Phase 2 (this build):** public pages — Home, Shop/Category, Product details, Search (with header instant suggestions), About, Contact, FAQ, Shipping & Returns, Privacy, Terms, custom 404 — powered by realistic placeholder data (20 products / 4 categories, Unsplash images) in `src/data/`. Cart, checkout, wishlist and auth routes remain placeholders for the next phase; «Buy now» already routes to `/checkout`.
**Phase 3:** Supabase catalogue (real queries via `src/services/catalogService.ts` + `CatalogContext`, local fallback until keys are set), full cart system (guest localStorage, DB sync + merge on login, stock validation, discount codes, shipping estimate, drawer + `/cart` page), wishlist (DB for logged-in users), and email/Google auth pages. See [`supabase/SETUP.md`](./supabase/SETUP.md).
**Phase 4:** complete auth (forgot/reset password, email verification, protected `/account` with profile/saved addresses/order history/wishlist) and single-page 3-step checkout — shipping with all 27 governorates + DB-backed `shipping_rates`, COD or online payment (Paymob primary / Stripe fallback via Edge Functions, secrets server-side), atomic `create_order` RPC (stock decrement), order-confirmation email Edge Function, thank-you page with order number, guest checkout, and graceful payment-failure retry. See [`supabase/checkout_migration.sql`](./supabase/checkout_migration.sql).
**Phase 5:** secure admin dashboard at `/admin` — role from a separate `user_roles` table via `is_admin()` (RLS-enforced; demo mode locally), sidebar/topbar RTL layout, overview KPIs + 30-day sales chart, orders with search/filters/bulk status + detail page (status change emails the customer, printable invoice), products (CRUD, multi-image Supabase Storage uploads, variants/specs, active toggle, CSV import), categories, customers with history, DB-backed discount codes (percent/fixed, expiry, usage limits — wired into cart/checkout), shipping rates, and store settings that drive the footer/contact info.

## Tech

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`) + shadcn/ui-style components (Radix primitives)
- React Router 7
- Supabase (`@supabase/supabase-js`) — client in `src/lib/supabase.ts`, schema in `supabase/schema.sql`
- Sonner toasts, Lucide icons

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc + production build
npm run lint
```

Copy `.env.example` → `.env.local` and add your Supabase keys when ready; the UI works without them.

## Design system

Tokens live in `src/index.css` as CSS variables (`:root` / `.dark`) mapped into Tailwind via `@theme inline`:

| Token     | Value     | Usage                        |
| --------- | --------- | ---------------------------- |
| `--primary` | `#1E3A8A` | brand blue — buttons, links  |
| `--accent`  | `#F59E0B` | amber — sale badges, highlights |
| `--radius`  | `0.75rem` | 12px corners everywhere      |

- Fonts: **Cairo** (Arabic UI) + **Inter** (Latin/numbers). Prices always render in Inter via `.font-num`.
- `shadow-soft` / `shadow-lift`, 150–200ms transitions, skeleton loaders, visible focus rings, `prefers-reduced-motion` respected.
- Dark mode: toggle in header (persisted, follows OS by default).

## Layout & routing

- `src/components/layout/Header.tsx` — sticky: promo bar, logo, search (desktop + mobile row), language toggle (AR ⇄ EN, flips `dir`), theme toggle, account dropdown, cart button with live counter, category nav, mobile drawer.
- `src/components/layout/Footer.tsx` — newsletter (toast-validated), link columns, contact, social icons, payment badges (Visa, Mastercard, Fawry, Vodafone Cash, COD), EGP/VAT note.
- `src/components/layout/CartDrawer.tsx` — slide-in cart (opens end-side: left in RTL), quantity controls, subtotal, empty state.
- Routes (`src/App.tsx`): `/`, `/shop`, `/category/:slug`, `/product/:slug`, `/search`, `/cart`, `/checkout`, `/wishlist`, `/login`, `/register`, `/account`, `/account/orders`, `/about`, `/contact`, `/faq`, `/shipping`, `/returns`, `/privacy`, `/terms`, `*` (404).

## i18n / RTL

Arabic-first. `LanguageContext` persists the locale, sets `document.dir`/`lang`, and provides the typed dictionary (`src/i18n/index.ts`) plus `egp(n)` formatting — `1,250 ج.م` / `EGP 1,250`. Layout uses logical properties (`ms-`, `me-`, `ps-`, `start-`) so flipping locale mirrors the whole UI.

## Public pages (Phase 2)

- **Home** (`src/pages/HomePage.tsx`): hero with floating featured-product card + stats, trust badges, category grid, best-sellers carousel, offers banner with live countdown & copyable code, new arrivals, customer reviews, newsletter.
- **Shop / Category** (`ShopPage`, shared `CatalogPage`): breadcrumb, sidebar filters (category, dual price-range slider, rating, in-stock), sort (featured/newest/price↑↓/best-selling), pagination, skeleton loading, empty state; `?filter=new|best|offers` presets from nav links; mobile filters drawer.
- **Product** (`ProductPage` + `ImageGallery`): gallery with hover-zoom, thumbnails and keyboard lightbox; size/colour variants, quantity, Add to cart / Buy now, stock states, tabs (description/specs/reviews), related products, sticky mobile buy bar. Variant selections flow into cart line names.
- **Search**: header combobox with instant suggestions (Arabic-normalised matching across both locales, keyboard ↑↓/Enter/Esc, trending terms when empty) + full `/search` page with live filtering.
- **Static**: About, Contact (validated form with toast), FAQ (accordion), Shipping, Returns, Privacy, Terms (content in `src/content/staticPages.ts`), plus a custom 404 with category shortcuts.
- **Data layer**: `src/data/catalog.ts` (local fallback catalogue + seed source), `src/data/reviews.ts`, pure filter/sort/search logic in `src/lib/catalog.ts`.

## Database, Cart, Wishlist & Auth (Phase 3)

- **Supabase**: `supabase/schema.sql` (categories, products with `images[]`/`variants`/`specs` jsonb, product_reviews, cart_items, wishlist_items, profiles, orders — all with RLS) + generated `supabase/seed.sql` (20 products/4 categories/7 reviews; regenerate via `node scripts/generate-seed.mjs`). Setup steps: [`supabase/SETUP.md`](./supabase/SETUP.md).
- **Catalogue service** (`src/services/catalogService.ts` + `CatalogContext`): real PostgREST queries when env keys are set; loading skeletons everywhere, and a red error banner with Retry (falling back to local data) if the live fetch fails. Reviews load per-product from `product_reviews`.
- **Cart** (`CartContext` + `src/lib/cart.ts` + `src/services/cartService.ts`): stock-validated add/update (quantity capped at stock with Arabic error toast), slide-in drawer on add, full `/cart` page with subtotal, shipping estimate (free ≥ EGP 500 after discount, else EGP 40), discount codes (`NEXORA10`, `WELCOME15`), savings line and total. Guests persist to `localStorage`; logged-in users sync to `cart_items`, and the guest cart merges into the DB cart on login (quantities summed, capped at stock).
- **Wishlist** (`WishlistContext` + `/wishlist`): heart toggles anywhere; DB-backed for logged-in users (guests get a sign-in prompt in live mode, local storage in demo mode).
- **Auth** (`AuthContext` + `/login`, `/register`): email/password + Google OAuth (provider must be enabled in Supabase), `?next=` redirect support, dynamic account menu in the header.

## Structure (updated)

## Structure

```
src/
  components/ui/        button, badge, input, skeleton, separator, sheet, dropdown-menu,
                        tabs, accordion, slider, checkbox, textarea, label
  components/layout/    Header (instant search), Footer, Logo, CartDrawer, Layout
  components/common/    Breadcrumb, SectionHeader, RatingStars, QuantitySelector,
                        TrustBadges, NewsletterCTA, Pagination
  components/catalog/   CatalogPage (shared shop/search), FilterSidebar
  components/product/   ProductCard, ProductCarousel, ImageGallery
  pages/                HomePage, ShopPage, ProductPage, SearchPage, StaticPages, NotFoundPage,
                        CartPage, WishlistPage, AuthPages (login/register)
  data/                 catalog.ts (fallback/seed catalogue), reviews.ts
  services/             catalogService (Supabase queries), cartService (cart/wishlist DB sync)
  content/              staticPages.ts (About/FAQ/legal copy, bilingual)
  context/              Language, Theme, Catalog, Auth, Wishlist, Cart providers
  i18n/                 ar/en dictionaries
  lib/                  utils (cn), format (EGP), catalog (search/filter/sort), cart (totals/merge), supabase client
  types/                Product / Category / Review domain types
supabase/               schema.sql (tables + RLS), seed.sql (generated), SETUP.md
scripts/                generate-seed.mjs
```
