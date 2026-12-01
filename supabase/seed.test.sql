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
    'OGN-040',
    'OGN',
    array['Fury'],
    4,
    null,
    'Rare',
    'Near Mint',
    'Non-Foil',
    150.00,
    4,
    true,
    'Test environment sample listing'
  ),
  (
    'test-card-2',
    'jinx-loose-cannon',
    'Jinx, Loose Cannon',
    'OGN-001',
    'OGN',
    array['Fury', 'Chaos'],
    5,
    5,
    'Showcase',
    'Near Mint',
    'Foil',
    450.00,
    2,
    true,
    'Test environment sample listing'
  ),
  (
    'test-card-3',
    'viktor-herald-of-the-arcane',
    'Viktor, Herald of the Arcane',
    'OGN-072',
    'OGN',
    array['Mind', 'Order'],
    4,
    4,
    'Epic',
    'Lightly Played',
    'Non-Foil',
    220.00,
    3,
    true,
    'Test environment sample listing'
  )
on conflict (card_slug, condition, finish) do nothing;
