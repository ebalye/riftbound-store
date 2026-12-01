-- 1. Seller Card Inventory
create table public.store_listings (
  id uuid primary key default gen_random_uuid(),
  card_id text not null,
  card_slug text not null,
  card_name text not null,
  public_code text,
  set_id text,
  domains text[] not null default '{}',
  energy integer,
  might integer,
  rarity text,
  image_url text,
  condition text not null default 'Near Mint',
  finish text not null default 'Non-Foil',
  price_php numeric(10, 2) not null check (price_php >= 0),
  compare_at_price_php numeric(10, 2),
  stock_quantity integer not null default 1 check (stock_quantity >= 0),
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (card_slug, condition, finish)
);

-- 2. Customer Orders (Shopify-style guest checkout + Xendit tracking)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_email text not null,
  customer_phone text,
  marketing_opt_in boolean not null default false,
  delivery_method text not null,
  shipping_address jsonb not null,
  billing_address jsonb not null,
  subtotal_php numeric(10, 2) not null,
  shipping_fee_php numeric(10, 2) not null default 0,
  total_php numeric(10, 2) not null,
  payment_status text not null default 'awaiting_payment',
  fulfillment_status text not null default 'unfulfilled',
  xendit_invoice_id text unique,
  xendit_invoice_url text,
  payment_channel text,
  paid_at timestamptz,
  tracking_number text,
  customer_note text,
  stock_restored boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Order Line Items
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  listing_id uuid references public.store_listings(id) on delete set null,
  card_slug text not null,
  card_name text not null,
  public_code text,
  image_url text,
  condition text not null,
  finish text not null,
  quantity integer not null check (quantity > 0),
  unit_price_php numeric(10, 2) not null,
  line_total_php numeric(10, 2) not null
);

-- 4. Authorized Seller Admins
create table public.seller_admins (
  email text primary key,
  created_at timestamptz not null default now()
);

create or replace function public.is_seller_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.seller_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- RLS Policies
alter table public.store_listings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.seller_admins enable row level security;

create policy "Public can view active listings"
  on public.store_listings for select
  using (is_active = true);

create policy "Seller admin manages listings"
  on public.store_listings for all
  using (public.is_seller_admin())
  with check (public.is_seller_admin());

create policy "Seller admin reads orders"
  on public.orders for select
  using (public.is_seller_admin());

create policy "Seller admin updates orders"
  on public.orders for update
  using (public.is_seller_admin())
  with check (public.is_seller_admin());

create policy "Seller admin reads order items"
  on public.order_items for select
  using (public.is_seller_admin());
