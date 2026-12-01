alter table public.orders
  add column if not exists confirmed_email_sent_at timestamptz,
  add column if not exists confirmed_email_id text,
  add column if not exists shipped_email_sent_at timestamptz,
  add column if not exists shipped_email_id text,
  add column if not exists last_email_error text;
