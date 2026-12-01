-- 1. Add bank transfer & proof-of-payment columns to orders
alter table public.orders
  add column if not exists payment_method text not null default 'xendit',
  add column if not exists payment_proof_url text,
  add column if not exists bank_reference text;

-- 2. Create public storage bucket for payment proofs
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do nothing;

create policy "Anyone can upload payment proofs"
  on storage.objects for insert
  with check (bucket_id = 'payment-proofs');

create policy "Anyone can view payment proofs"
  on storage.objects for select
  using (bucket_id = 'payment-proofs');

-- 3. RPC for guest buyers to attach/update proof of payment on pending bank transfer orders
create or replace function public.submit_bank_transfer_proof(
  p_order_number text,
  p_proof_url text,
  p_reference text default null
)
returns boolean
language plpgsql
security definer
as $$
begin
  update public.orders
  set payment_proof_url = p_proof_url,
      bank_reference = coalesce(nullif(p_reference, ''), bank_reference),
      updated_at = now()
  where order_number = p_order_number
    and payment_method = 'bank_transfer'
    and payment_status = 'pending';

  return found;
end;
$$;
