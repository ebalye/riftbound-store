-- 1. Cloud-synced & publicly shareable decks
create table if not exists public.decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'New Riftbound Deck',
  is_public boolean not null default false,
  legend_slug text,
  champion_slug text,
  deck_data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.decks enable row level security;

create policy "Owners manage their own decks"
  on public.decks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Public can view shared decks"
  on public.decks for select
  using (is_public = true);

-- 2. Personal Collection Binder
create table if not exists public.collection_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  card_slug text not null,
  card_name text not null,
  public_code text,
  image_url text,
  condition text not null default 'Near Mint',
  finish text not null default 'Non-Foil',
  quantity integer not null default 1 check (quantity > 0),
  estimated_price_php numeric(10, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, card_slug, condition, finish)
);

alter table public.collection_items enable row level security;

create policy "Owners manage their collection"
  on public.collection_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Instant Buylist / Trade-In Submissions
create table if not exists public.buylist_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_email text not null,
  payout_method text not null default 'store_credit',
  items jsonb not null,
  total_quote_php numeric(10, 2) not null,
  status text not null default 'submitted',
  created_at timestamptz not null default now()
);

alter table public.buylist_submissions enable row level security;

create policy "Users can submit and view own buylist"
  on public.buylist_submissions for select
  using (auth.uid() = user_id or public.is_seller_admin());

create policy "Anyone authenticated or guest can insert buylist"
  on public.buylist_submissions for insert
  with check (true);

create policy "Seller admin updates buylist"
  on public.buylist_submissions for update
  using (public.is_seller_admin());

-- 4. Competitive Meta & Tournament Decks
create table if not exists public.tournament_decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_name text not null,
  placement text not null default 'Top 8',
  legend_slug text not null,
  legend_name text not null,
  champion_slug text,
  deck_data jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.tournament_decks enable row level security;

create policy "Public can view tournament decks"
  on public.tournament_decks for select
  using (true);

create policy "Authenticated users submit tournament decks"
  on public.tournament_decks for insert
  with check (auth.uid() = user_id);

-- 5. Allow signed-in customers to view their own orders in /account
create policy "Customers can view own orders by email"
  on public.orders for select
  using (lower(customer_email) = lower(coalesce(auth.jwt() ->> 'email', '')));

create policy "Customers can view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and lower(o.customer_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );
