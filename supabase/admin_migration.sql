-- ============================================================================
-- NEXORA — Phase 5 migration: admin roles, discount codes, store settings,
-- product image storage, and admin RLS policies.
-- Run AFTER schema.sql + checkout_migration.sql (+ seed.sql) in SQL Editor.
-- ============================================================================

-- ------------------------------------------------------------------ user_roles
-- Role lives in its OWN table (never a user-editable profile field).
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer' check (role in ('admin', 'customer')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

-- True when the current user has an 'admin' row. SECURITY DEFINER so policy
-- checks on other tables can use it without recursive RLS on user_roles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

-- Users may read only their own role row.
drop policy if exists "users read own role" on public.user_roles;
create policy "users read own role" on public.user_roles
  for select using (auth.uid() = user_id);

-- Grant/revoke admin (run manually in SQL Editor, as your own user id):
--   insert into public.user_roles (user_id, role)
--   values ('<auth-user-uuid>', 'admin')
--   on conflict (user_id) do update set role = 'admin';

-- ------------------------------------------------------------------ profiles.email
-- Customers list needs emails; auth.users is not readable via PostgREST.
alter table public.profiles add column if not exists email text;

-- Backfill from auth.users + keep in sync on new signups.
update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id and (p.email is null or p.email = '');

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  )
  on conflict (id) do update
    set email = coalesce(excluded.email, public.profiles.email);
  return new;
end;
$$;

-- --------------------------------------------------------------- discount_codes
create table if not exists public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,                    -- stored upper-case
  description text,
  type text not null default 'percent' check (type in ('percent', 'fixed')),
  value numeric(12, 2) not null check (value > 0),
  min_order_amount numeric(12, 2),
  max_uses int check (max_uses is null or max_uses > 0),
  used_count int not null default 0,
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.discount_codes enable row level security;

-- Shoppers can read ACTIVE, in-window codes (needed to validate at checkout);
-- admins can read/manage all rows.
drop policy if exists "active discount codes are readable" on public.discount_codes;
create policy "active discount codes are readable" on public.discount_codes
  for select using (
    is_active
    and (starts_at is null or starts_at <= now())
    and (expires_at is null or expires_at > now())
  );
drop policy if exists "admins manage discount codes" on public.discount_codes;
create policy "admins manage discount codes" on public.discount_codes
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.discount_codes (code, type, value) values
  ('NEXORA10', 'percent', 10),
  ('WELCOME15', 'percent', 15)
on conflict (code) do nothing;

-- Increment usage atomically at order creation (definer: callable by anon).
create or replace function public.increment_discount_usage(p_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.discount_codes
  set used_count = used_count + 1
  where upper(code) = upper(p_code)
    and is_active
    and (max_uses is null or used_count < max_uses)
    and (starts_at is null or starts_at <= now())
    and (expires_at is null or expires_at > now());
end;
$$;

grant execute on function public.increment_discount_usage(text) to anon, authenticated;

-- --------------------------------------------------------------- store_settings
create table if not exists public.store_settings (
  id int primary key check (id = 1),
  name_ar text,
  name_en text,
  logo_url text,
  contact_email text,
  contact_phone text,
  address_ar text,
  address_en text,
  social_facebook text,
  social_instagram text,
  social_x text,
  social_youtube text,
  social_tiktok text,
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

drop policy if exists "store settings are public" on public.store_settings;
create policy "store settings are public" on public.store_settings
  for select using (true);
drop policy if exists "admins manage store settings" on public.store_settings;
create policy "admins manage store settings" on public.store_settings
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.store_settings (id) values (1)
on conflict (id) do nothing;

-- ---------------------------------------------------- product images storage bucket
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Public read is handled by the public bucket; writes are admin-only.
drop policy if exists "product images admin insert" on storage.objects;
create policy "product images admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "product images admin update" on storage.objects;
create policy "product images admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "product images admin delete" on storage.objects;
create policy "product images admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- ============================================================================
-- Admin policies on existing tables (catalogue writes, orders, customers)
-- ============================================================================

-- products / categories: admin write access (public read already exists)
drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins manage categories" on public.categories;
create policy "admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- product_reviews: anyone can read; admins can delete/manage
drop policy if exists "admins manage reviews" on public.product_reviews;
create policy "admins manage reviews" on public.product_reviews
  for all using (public.is_admin()) with check (public.is_admin());

-- orders / order_items: admins read + update everything
drop policy if exists "admins read all orders" on public.orders;
create policy "admins read all orders" on public.orders
  for select using (public.is_admin());
drop policy if exists "admins update orders" on public.orders;
create policy "admins update orders" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins read all order items" on public.order_items;
create policy "admins read all order items" on public.order_items
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id is null or o.user_id = auth.uid())
    )
  );

-- profiles: admins can list customers
drop policy if exists "admins read all profiles" on public.profiles;
create policy "admins read all profiles" on public.profiles
  for select using (public.is_admin());

-- shipping_rates: admins manage fees (public read already exists)
drop policy if exists "admins manage shipping rates" on public.shipping_rates;
create policy "admins manage shipping rates" on public.shipping_rates
  for all using (public.is_admin()) with check (public.is_admin());

-- addresses: admins can inspect customer addresses if needed
drop policy if exists "admins read all addresses" on public.addresses;
create policy "admins read all addresses" on public.addresses
  for select using (public.is_admin());
