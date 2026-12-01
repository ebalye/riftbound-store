-- Local meetup / pickup locations managed by seller admin
create table if not exists public.meetup_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  schedule_notes text,
  fee_php numeric(10, 2) not null default 0 check (fee_php >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.meetup_locations enable row level security;

create policy "Public can view active meetup locations"
  on public.meetup_locations for select
  using (is_active = true);

create policy "Seller admin manages meetup locations"
  on public.meetup_locations for all
  using (public.is_seller_admin())
  with check (public.is_seller_admin());

alter table public.orders
  add column if not exists meetup_location_name text;
