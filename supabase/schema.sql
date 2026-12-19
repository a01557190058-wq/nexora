-- ============================================================================
-- NEXORA — Supabase schema (Phase 3)
-- Run order in Supabase Dashboard → SQL Editor:
--   1. schema.sql   (this file — tables, RLS, triggers)
--   2. seed.sql     (categories, products, reviews)
-- Then copy Project URL + anon key into .env.local (see .env.example).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------ profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Auto-create a profile row when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  description_ar text,
  description_en text,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------ products
-- variants jsonb shape:
-- { "sizes": ["40","41",...],
--   "colors": [{ "id": "black", "value": "#111827",
--                "name": { "ar": "أسود", "en": "Black" } }] }
-- specs jsonb shape:
-- [{ "label": { "ar": "...", "en": "..." }, "value": { "ar": "...", "en": "..." } }]
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  description_ar text,
  description_en text,
  brand text,
  category_id uuid references public.categories (id) on delete set null,
  price numeric(12, 2) not null check (price >= 0),              -- EGP
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= price),
  images text[] not null default '{}',
  variants jsonb not null default '{}'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  rating numeric(3, 2) not null default 0 check (rating between 0 and 5),
  reviews_count int not null default 0 check (reviews_count >= 0),
  sales int not null default 0 check (sales >= 0),
  stock int not null default 0 check (stock >= 0),
  is_new boolean not null default false,
  is_best_seller boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_active_created_idx
  on public.products (is_active, created_at desc);

-- ------------------------------------------------------------- product_reviews
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  author_name_ar text not null default '',
  author_name_en text not null default '',
  rating int not null check (rating between 1 and 5),
  title_ar text,
  title_en text,
  body_ar text,
  body_en text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists product_reviews_product_idx
  on public.product_reviews (product_id, created_at desc);

-- ----------------------------------------------------------------- cart_items
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  variant_key text not null default '',          -- e.g. "size:42|color:black"
  variant_label_ar text,
  variant_label_en text,
  quantity int not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id, variant_key)
);

create index if not exists cart_items_user_idx on public.cart_items (user_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists cart_items_touch on public.cart_items;
create trigger cart_items_touch
  before update on public.cart_items
  for each row execute function public.touch_updated_at();

-- --------------------------------------------------------------- wishlist_items
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists wishlist_items_user_idx on public.wishlist_items (user_id);

-- --------------------------------------------------------------------- orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned')),
  subtotal numeric(12, 2) not null,
  discount numeric(12, 2) not null default 0,
  discount_code text,
  shipping_fee numeric(12, 2) not null default 0,
  total numeric(12, 2) not null,
  payment_method text not null default 'cod'
    check (payment_method in ('cod', 'card', 'fawry', 'vodafone_cash')),
  shipping_address jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  name text not null,
  variant_key text not null default '',
  unit_price numeric(12, 2) not null,
  quantity int not null check (quantity > 0)
);

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_reviews enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Catalogue: anyone (incl. guests) can read live rows.
drop policy if exists "categories are public" on public.categories;
create policy "categories are public" on public.categories
  for select using (true);

drop policy if exists "active products are public" on public.products;
create policy "active products are public" on public.products
  for select using (is_active);

drop policy if exists "reviews are public" on public.product_reviews;
create policy "reviews are public" on public.product_reviews
  for select using (true);

-- Profiles: users see/edit only their own row.
drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Cart: full access to own rows only.
drop policy if exists "cart select own" on public.cart_items;
create policy "cart select own" on public.cart_items
  for select using (auth.uid() = user_id);
drop policy if exists "cart insert own" on public.cart_items;
create policy "cart insert own" on public.cart_items
  for insert with check (auth.uid() = user_id);
drop policy if exists "cart update own" on public.cart_items;
create policy "cart update own" on public.cart_items
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "cart delete own" on public.cart_items;
create policy "cart delete own" on public.cart_items
  for delete using (auth.uid() = user_id);

-- Wishlist: full access to own rows only.
drop policy if exists "wishlist select own" on public.wishlist_items;
create policy "wishlist select own" on public.wishlist_items
  for select using (auth.uid() = user_id);
drop policy if exists "wishlist insert own" on public.wishlist_items;
create policy "wishlist insert own" on public.wishlist_items
  for insert with check (auth.uid() = user_id);
drop policy if exists "wishlist delete own" on public.wishlist_items;
create policy "wishlist delete own" on public.wishlist_items
  for delete using (auth.uid() = user_id);

-- Orders: users read/create their own.
drop policy if exists "users read own orders" on public.orders;
create policy "users read own orders" on public.orders
  for select using (auth.uid() = user_id);
drop policy if exists "users create own orders" on public.orders;
create policy "users create own orders" on public.orders
  for insert with check (auth.uid() = user_id);
drop policy if exists "users read own order items" on public.order_items;
create policy "users read own order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );
