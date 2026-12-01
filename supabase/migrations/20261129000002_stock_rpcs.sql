create sequence if not exists public.order_number_seq start 1001;

-- Atomically lock listings, verify stock, compute server totals, and reserve stock
create or replace function public.create_order_and_reserve_stock(
  p_order jsonb,
  p_items jsonb
)
returns table (order_id uuid, order_number text, total_php numeric)
language plpgsql
security definer
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_order_number text := 'RB-' || nextval('public.order_number_seq')::text;
  v_subtotal numeric(10, 2) := 0;
  v_shipping numeric(10, 2) := coalesce((p_order ->> 'shipping_fee_php')::numeric, 0);
  v_total numeric(10, 2);
  v_item jsonb;
  v_listing public.store_listings%rowtype;
  v_qty integer;
  v_line_total numeric(10, 2);
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid item quantity';
    end if;

    select * into v_listing
    from public.store_listings
    where id = (v_item ->> 'listing_id')::uuid
      and is_active = true
    for update;

    if not found then
      raise exception 'Listing % is no longer available', v_item ->> 'listing_id';
    end if;

    if v_listing.stock_quantity < v_qty then
      raise exception 'Insufficient stock for % (% left)', v_listing.card_name, v_listing.stock_quantity;
    end if;

    update public.store_listings
    set stock_quantity = stock_quantity - v_qty,
        updated_at = now()
    where id = v_listing.id;

    v_line_total := v_listing.price_php * v_qty;
    v_subtotal := v_subtotal + v_line_total;
  end loop;

  v_total := v_subtotal + v_shipping;

  insert into public.orders (
    id, order_number, customer_email, customer_phone, marketing_opt_in,
    delivery_method, shipping_address, billing_address,
    subtotal_php, shipping_fee_php, total_php, customer_note
  ) values (
    v_order_id, v_order_number,
    p_order ->> 'customer_email',
    p_order ->> 'customer_phone',
    coalesce((p_order ->> 'marketing_opt_in')::boolean, false),
    p_order ->> 'delivery_method',
    p_order -> 'shipping_address',
    p_order -> 'billing_address',
    v_subtotal, v_shipping, v_total,
    p_order ->> 'customer_note'
  );

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    select * into v_listing
    from public.store_listings
    where id = (v_item ->> 'listing_id')::uuid;

    insert into public.order_items (
      order_id, listing_id, card_slug, card_name, public_code,
      image_url, condition, finish, quantity, unit_price_php, line_total_php
    ) values (
      v_order_id, v_listing.id, v_listing.card_slug, v_listing.card_name, v_listing.public_code,
      v_listing.image_url, v_listing.condition, v_listing.finish,
      v_qty, v_listing.price_php, v_listing.price_php * v_qty
    );
  end loop;

  return query select v_order_id, v_order_number, v_total;
end;
$$;

-- Idempotently restore stock when an order expires or is cancelled
create or replace function public.restore_order_stock(p_order_id uuid)
returns boolean
language plpgsql
security definer
as $$
declare
  v_restored boolean;
  v_item record;
begin
  select stock_restored into v_restored
  from public.orders
  where id = p_order_id
  for update;

  if not found or v_restored then
    return false;
  end if;

  for v_item in
    select listing_id, quantity
    from public.order_items
    where order_id = p_order_id and listing_id is not null
  loop
    update public.store_listings
    set stock_quantity = stock_quantity + v_item.quantity,
        updated_at = now()
    where id = v_item.listing_id;
  end loop;

  update public.orders
  set stock_restored = true,
      updated_at = now()
  where id = p_order_id;

  return true;
end;
$$;
