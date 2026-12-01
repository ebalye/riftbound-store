alter table public.orders
  add column if not exists courier text not null default 'LBC';
