-- migracion: endurecer operaciones criticas (el cliente nunca elige al owner)

-- create_order: el comprador solo puede crear ordenes a su nombre.
create or replace function public.create_order(
  p_customer_id uuid,
  p_address_id uuid,
  p_items jsonb,
  p_currency char(3) default 'PEN',
  p_shipping_total numeric(12,2) default 0,
  p_tax_total numeric(12,2) default 0,
  p_discount_total numeric(12,2) default 0,
  p_notes text default null,
  p_idempotency_key text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_existing public.orders;
  v_item jsonb;
  v_product_id uuid;
  v_qty integer;
  v_totals public.order_totals;
begin
  if p_customer_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if auth.uid() is not null and p_customer_id <> auth.uid() then
    raise exception 'FORBIDDEN';
  end if;

  if p_idempotency_key is not null then
    select * into v_existing
    from public.orders
    where idempotency_key = p_idempotency_key and customer_id = p_customer_id
    limit 1;
    if found then
      return v_existing;
    end if;
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'CARRITO_VACIO';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item ->> 'product_id')::uuid;
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty <= 0 then
      raise exception 'CANTIDAD_INVALIDA';
    end if;
    perform public.reserve_inventory(v_product_id, v_qty);
  end loop;

  v_totals := public.calculate_order_totals(p_items, p_shipping_total, p_tax_total, p_discount_total, p_currency);

  insert into public.orders (
    customer_id, currency, subtotal, discount_total, shipping_total, tax_total, grand_total,
    idempotency_key, shipping_address_id, notes
  )
  values (
    p_customer_id, p_currency, v_totals.subtotal, v_totals.discount_total, v_totals.shipping_total,
    v_totals.tax_total, v_totals.grand_total, p_idempotency_key, p_address_id, p_notes
  )
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item ->> 'product_id')::uuid;
    v_qty := (v_item ->> 'quantity')::integer;

    insert into public.order_items (order_id, product_id, sku_snapshot, name_snapshot, unit_price, quantity, line_total, currency)
    select
      v_order.id,
      p.id,
      p.sku,
      p.name,
      public.current_unit_price(p.id, p_currency),
      v_qty,
      round(public.current_unit_price(p.id, p_currency) * v_qty, 2),
      p_currency
    from public.products p
    where p.id = v_product_id;

    insert into public.stock_movements (product_id, movement_type, quantity_delta, reason, reference_type, reference_id, user_id)
    values (v_product_id, 'reservation', v_qty, 'orden ' || v_order.order_number, 'order', v_order.id, p_customer_id);
  end loop;

  insert into public.payments (order_id, provider, status)
  values (v_order.id, 'manual', 'pending');

  return v_order;
end;
$$;

-- create_reservation: el usuario solo puede reservar a su nombre.
create or replace function public.create_reservation(
  p_user_id uuid,
  p_slot_id uuid,
  p_reserved_date date,
  p_reserved_time time,
  p_party_size integer,
  p_full_name text,
  p_email text,
  p_phone text,
  p_notes text default null
)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot public.reservation_slots%rowtype;
  v_used integer := 0;
  v_res public.reservations;
begin
  if p_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if auth.uid() is not null and p_user_id <> auth.uid() then
    raise exception 'FORBIDDEN';
  end if;

  if p_party_size <= 0 then
    raise exception 'PARTY_SIZE_INVALIDO';
  end if;

  if p_slot_id is not null then
    select * into v_slot
    from public.reservation_slots
    where id = p_slot_id and active
    for update;

    if not found then
      raise exception 'SLOT_INVALIDO';
    end if;

    select coalesce(sum(r.party_size), 0) into v_used
    from public.reservations r
    where r.slot_id = v_slot.id
      and r.reserved_date = p_reserved_date
      and r.status not in ('cancelled', 'rejected', 'no_show');

    if v_used + p_party_size > v_slot.capacity then
      raise exception 'CAPACIDAD_AGOTADA';
    end if;
  end if;

  insert into public.reservations (user_id, slot_id, reserved_date, reserved_time, party_size, full_name, email, phone, notes)
  values (p_user_id, p_slot_id, p_reserved_date, p_reserved_time, p_party_size, p_full_name, p_email, p_phone, p_notes)
  returning * into v_res;

  return v_res;
end;
$$;