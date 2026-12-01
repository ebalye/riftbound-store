-- Test-environment-only sample listings.
-- Run ONLY against your TEST Supabase project (`bun run supabase:seed:test`), never production.
insert into public.store_listings (
  card_id,
  card_slug,
  card_name,
  public_code,
  set_id,
  domains,
  energy,
  might,
  rarity,
  image_url,
  condition,
  finish,
  price_php,
  stock_quantity,
  is_active,
  notes
)
values
  (
    'test-card-1',
    'super-mega-death-rocket',
    'Super Mega Death Rocket!',
    'OGN-252/298',
    'OGN',
    array['Fury'],
    4,
    null,
    'Rare',
    'https://openrift.app/media/cards/9d758705-19f8-4d3b-87d2-b596d3c8c67e-full.webp',
    'Near Mint',
    'Non-Foil',
    150.00,
    4,
    true,
    'Test environment sample listing'
  ),
  (
    '019cfc3b-038b-7152-9aca-d3d552ecc5f7',
    'jinx-demolitionist',
    'Jinx, Demolitionist',
    'OGN-030/298',
    'OGN',
    array['Fury'],
    3,
    4,
    'Rare',
    'https://openrift.app/media/cards/a4138624-029f-416e-9937-b753af0b8627-full.webp',
    'Near Mint',
    'Foil',
    450.00,
    2,
    true,
    'Test environment sample listing'
  ),
  (
    '019cfc3b-0389-737c-b694-ede9591326bb',
    'viktor-leader',
    'Viktor, Leader',
    'OGN-246/298',
    'OGN',
    array['Order'],
    4,
    4,
    'Epic',
    'https://openrift.app/media/cards/544df4e8-7d43-4ffa-a9b1-3a08e8be6add-full.webp',
    'Lightly Played',
    'Non-Foil',
    220.00,
    3,
    true,
    'Test environment sample listing'
  )
on conflict (card_slug, condition, finish) do update
set
  public_code = excluded.public_code,
  image_url = excluded.image_url;

insert into public.meetup_locations (name, address, schedule_notes, fee_php, is_active)
select 'Robinsons Galleria', 'Ortigas Ave, Quezon City (Level 3 Hobby Area)', 'Weekdays 6–8 PM · Weekends by schedule', 0, true
where not exists (select 1 from public.meetup_locations where name = 'Robinsons Galleria');

insert into public.meetup_locations (name, address, schedule_notes, fee_php, is_active)
select 'SM Megamall', 'Bldg A, Mandaluyong City (Food Court / LGS Area)', 'Saturdays & Sundays 1–6 PM', 0, true
where not exists (select 1 from public.meetup_locations where name = 'SM Megamall');
