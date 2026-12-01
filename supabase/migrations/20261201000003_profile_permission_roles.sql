-- 1. Add permission_role to public.profiles
alter table public.profiles
  add column if not exists permission_role text not null default 'customer'
  check (permission_role in ('customer', 'staff', 'admin'));

-- 2. Backfill existing admin accounts from public.seller_admins
update public.profiles p
set permission_role = 'admin',
    updated_at = now()
from public.seller_admins sa
where lower(p.email) = lower(sa.email);

-- 3. Harden RLS policies on public.profiles so clients cannot set or escalate permission_role
alter policy "Users can insert own profile"
  on public.profiles
  with check (
    (select auth.uid()) = id
    and permission_role = 'customer'
  );

alter policy "Users can update own profile"
  on public.profiles
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and permission_role = (
      select p.permission_role
      from public.profiles p
      where p.id = (select auth.uid())
    )
  );

-- 4. Defense-in-depth trigger: only service_role / Supabase SQL Editor can change permission_role
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.permission_role is distinct from old.permission_role then
    if current_user not in ('postgres', 'supabase_admin', 'service_role')
       and coalesce(auth.role(), '') <> 'service_role' then
      raise exception 'Only service_role or Supabase SQL Editor can modify permission_role';
    end if;
  end if;
  return new;
end;
$$;

create or replace trigger enforce_profile_role_guard
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

-- 5. Update handle_new_user() so new signups default to 'customer' (or 'admin' if seeded in seller_admins)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text := 'customer';
begin
  if exists (
    select 1 from public.seller_admins
    where lower(email) = lower(coalesce(new.email, ''))
  ) then
    v_role := 'admin';
  end if;

  insert into public.profiles (id, email, full_name, avatar_url, permission_role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    ),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    ),
    v_role
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- 6. Single-source-of-truth is_seller_admin() checking profiles.permission_role
create or replace function public.is_seller_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and permission_role = 'admin'
  );
$$;
