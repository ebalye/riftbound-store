-- Seed the seller admin from Postgres setting `app.seller_admin_email` if configured.
-- Alternatively, insert your admin email directly via the Supabase SQL Editor.
do $$
declare
  v_admin_email text := nullif(trim(coalesce(current_setting('app.seller_admin_email', true), '')), '');
begin
  if v_admin_email is not null then
    insert into public.seller_admins (email)
    values (lower(v_admin_email))
    on conflict (email) do nothing;
  end if;
end $$;
