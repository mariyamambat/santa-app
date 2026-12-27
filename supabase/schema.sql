-- ============================================================================
-- Santa: Hyperlocal Flash-Deals Marketplace Schema (Supabase / PostgreSQL)
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. SHOPS TABLE
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  category text not null check (category in ('bakery', 'cafe', 'sweets', 'produce', 'meals')),
  neighborhood text not null,
  maps_url text,
  fssai_number text,
  rating numeric(2, 1) not null default 4.8,
  created_at timestamptz not null default now()
);

-- 2. DEALS TABLE
create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  listing_type text not null check (listing_type in ('kitchen_pick', 'exact_item')),
  title text not null,
  curated_image_url text not null,
  live_photo_url text,
  condition_tag text not null check (condition_tag in ('Fresh Lot', 'Best Today', 'Imperfect')),
  vendor_note text,
  original_price integer not null check (original_price > 0),
  flash_price integer not null check (flash_price > 0),
  quantity_total integer not null check (quantity_total > 0),
  quantity_left integer not null check (quantity_left >= 0),
  pickup_window text not null,
  expires_at timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. ORDERS TABLE
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete cascade,
  buyer_id uuid references auth.users(id) on delete set null,
  shop_id uuid not null references public.shops(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  total_price integer not null check (total_price >= 0),
  pickup_pin char(4) not null,
  status text not null default 'ready' check (status in ('pending', 'paid', 'ready', 'redeemed', 'cancelled')),
  razorpay_order_id text,
  razorpay_payment_id text,
  issue_photo_url text,
  issue_note text,
  created_at timestamptz not null default now()
);

-- Idempotent migration for existing databases
alter table public.orders add column if not exists razorpay_order_id text;
alter table public.orders add column if not exists razorpay_payment_id text;
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'ready', 'redeemed', 'cancelled'));

create index if not exists idx_deals_active_feed
  on public.deals (is_active, quantity_left, expires_at);

create index if not exists idx_orders_shop_pin
  on public.orders (shop_id, pickup_pin, status);

-- ============================================================================
-- 4. SUPABASE STORAGE BUCKET: live-batch-photos
-- Public read, authenticated write
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('live-batch-photos', 'live-batch-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read for live-batch-photos" on storage.objects;
create policy "Public read for live-batch-photos"
  on storage.objects for select
  using (bucket_id = 'live-batch-photos');

drop policy if exists "Authenticated write for live-batch-photos" on storage.objects;
create policy "Authenticated write for live-batch-photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'live-batch-photos');

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- Note: Demo-friendly policies below allow unauthenticated prototype testing.
-- Tighten owner_id / buyer_id checks when Phone OTP Auth is enabled.
-- ============================================================================
alter table public.shops enable row level security;
alter table public.deals enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Public read shops" on public.shops;
create policy "Public read shops" on public.shops for select using (true);

drop policy if exists "Authenticated insert own shop" on public.shops;
create policy "Authenticated insert own shop"
  on public.shops for insert
  to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "Public read deals" on public.deals;
create policy "Public read deals" on public.deals for select using (true);

drop policy if exists "Allow insert deals" on public.deals;
create policy "Allow insert deals" on public.deals for insert with check (true);

drop policy if exists "Allow update deals" on public.deals;
create policy "Allow update deals" on public.deals for update using (true);

drop policy if exists "Public read orders" on public.orders;
create policy "Public read orders" on public.orders for select using (true);

drop policy if exists "Allow insert orders" on public.orders;
create policy "Allow insert orders" on public.orders for insert with check (true);

drop policy if exists "Allow update orders" on public.orders;
create policy "Allow update orders" on public.orders for update using (true);

-- ============================================================================
-- 6. REALTIME PUBLICATION (for live Pickup Pass updates)
-- ============================================================================
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.deals;

-- ============================================================================
-- 7. SEED STARTER BENGALURU SHOPS (Safe to re-run)
-- ============================================================================
insert into public.shops (id, name, category, neighborhood, maps_url, fssai_number, rating)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'Flour & Ember Bakehouse',
    'bakery',
    'Indiranagar',
    'https://www.google.com/maps/search/?api=1&query=Flour+%26+Ember+Bakehouse+Indiranagar+Bengaluru',
    '11223344550011',
    4.8
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Third Wave Roastery & Kitchen',
    'cafe',
    'Indiranagar',
    'https://www.google.com/maps/search/?api=1&query=Third+Wave+Coffee+100+Feet+Road+Indiranagar+Bengaluru',
    '11223344550022',
    4.7
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Sri Krishna Ghee Sweets',
    'sweets',
    'HSR Layout',
    'https://www.google.com/maps/search/?api=1&query=BDA+Complex+HSR+Layout+Bengaluru',
    '11223344550033',
    4.9
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Namma Fresh Mandis',
    'produce',
    'Koramangala',
    'https://www.google.com/maps/search/?api=1&query=Jyoti+Nivas+College+Koramangala+Bengaluru',
    '11223344550044',
    4.6
  )
on conflict (id) do nothing;
