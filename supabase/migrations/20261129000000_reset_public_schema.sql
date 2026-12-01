-- Drop any legacy/unused tables and sequences in public before creating the storefront schema
do $$
declare
  r record;
begin
  for r in (select tablename from pg_tables where schemaname = 'public') loop
    execute 'drop table if exists public.' || quote_ident(r.tablename) || ' cascade';
  end loop;
  for r in (select sequence_name from information_schema.sequences where sequence_schema = 'public') loop
    execute 'drop sequence if exists public.' || quote_ident(r.sequence_name) || ' cascade';
  end loop;
end $$;
