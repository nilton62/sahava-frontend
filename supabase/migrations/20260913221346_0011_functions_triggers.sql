-- migracion: funciones y triggers (precios, totales, stock, ordenes, reservas, transiciones, auditoria)

create type public.order_totals as (
  subtotal numeric(12,2),
  discount_total numeric(12,2),
  shipping_total numeric(12,2),
  tax_total numeric(12,2),
  grand_total numeric(12,2)
);

create or replace function public.current_unit_price(p_product_id uuid, p_currency char(3) default 'PEN')
returns numeric(12,2)
language sql
stable
as $$
  select coalesce(pp.sale_amount, pp.regular_amount)
  from public.product_prices pp
  where pp.product_id = p_product_id
    and pp.currency = p_currency
    and pp.active
    and pp.starts_at <= now()
    and (pp.ends_at is null or pp.ends_at > now())
  order by pp.starts_at desc
  limit 1;
$$;

create or replace function public.calculate_order_totals(
  p_items jsonb,
  p_shipping_total numeric(12,2) default 0,
  p_tax_total numeric(12,2) default 0,
  p_discount_total numeric(12,2) default 0,
  p_currency char(3) default 'PEN'
)
returns public.order_totals
language plpgsql
stable
as $$
declare
  v_subtotal numeric(12,2) := 0;
  v_item jsonb;
  v_qty integer;
  v_price numeric(12,2);
begin
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    v_price := public.current_unit_price((v_item ->> 'product_id')::uuid, p_currency);
    if v_price is null then
      raise exception 'PRODUCTO_SIN_PRECIO_VIGENTE';
    end if;
    v_subtotal := v_subtotal + round(v_price * v_qty, 2);
  end loop;
  return row(
    v_subtotal,
    p_discount_total,
    p_shipping_total,
    p_tax_total,
    v_subtotal - p_discount_total + p_shipping_total + p_tax_total
  );
end;
$$;

create or replace function public.reserve_inventory(p_product_id uuid, p_quantity integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.inventory%rowtype;
begin
  select * into v_inv
  from public.inventory
  where product_id = p_product_id
  for update;

  if not found then
    insert into public.inventory (product_id, track_inventory, stock_quantity, reserved_quantity)
    values (p_product_id, false, 0, 0)
    returning * into v_inv;
  end if;

  if not v_inv.track_inventory then
    return;
  end if;
  if v_inv.available_quantity < p_quantity then
    raise exception 'STOCK_INSUFICIENTE';
  end if;

  update public.inventory
  set reserved_quantity = reserved_quantity + p_quantity
  where id = v_inv.id;
end;
$$;

create or replace function public.release_reserved_inventory(p_product_id uuid, p_quantity integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.inventory
  set reserved_quantity = greatest(reserved_quantity - p_quantity, 0)
  where product_id = p_product_id and track_inventory;
end;
$$;

create or replace function public.commit_sale_inventory(p_product_id uuid, p_quantity integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.inventory%rowtype;
begin
  select * into v_inv
  from public.inventory
  where product_id = p_product_id
  for update;

  if not found or not v_inv.track_inventory then
    return;
  end if;
  if v_inv.stock_quantity < p_quantity then
    raise exception 'STOCK_INSUFICIENTE';
  end if;

  update public.inventory
  set stock_quantity = stock_quantity - p_quantity,
      reserved_quantity = greatest(reserved_quantity - p_quantity, 0)
  where id = v_inv.id;
end;
$$;

create or replace function public.restock_inventory(p_product_id uuid, p_quantity integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.inventory
  set stock_quantity = stock_quantity + p_quantity
  where product_id = p_product_id and track_inventory;
end;
$$;

-- transiciones de estado
create or replace function public.orders_check_status_transition()
returns trigger
language plpgsql
as $$
begin
  if new.customer_id is distinct from old.customer_id or new.order_number is distinct from old.order_number then
    raise exception 'ORDEN_INMUTABLE';
  end if;

  if new.status is distinct from old.status then
    if not (
      (old.status = 'pending' and new.status in ('confirmed', 'cancelled'))
      or (old.status = 'confirmed' and new.status in ('processing', 'cancelled'))
      or (old.status = 'processing' and new.status in ('shipped', 'cancelled'))
      or (old.status = 'shipped' and new.status = 'delivered')
    ) then
      raise exception 'TRANSICION_ORDEN_INVALIDA';
    end if;
  end if;

  if new.payment_status is distinct from old.payment_status then
    if not (
      (old.payment_status = 'pending' and new.payment_status in ('authorized', 'failed'))
      or (old.payment_status = 'authorized' and new.payment_status in ('paid', 'failed'))
      or (old.payment_status = 'paid' and new.payment_status in ('partially_refunded', 'refunded'))
    ) then
      raise exception 'TRANSICION_PAGO_INVALIDA';
    end if;
  end if;

  return new;
end;
$$;

create trigger orders_check_status_transition
  before update on public.orders
  for each row execute function public.orders_check_status_transition();

create or replace function public.payments_check_status_transition()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    if not (
      (old.status = 'pending' and new.status in ('authorized', 'failed'))
      or (old.status = 'authorized' and new.status in ('paid', 'failed'))
      or (old.status = 'paid' and new.status in ('partially_refunded', 'refunded'))
    ) then
      raise exception 'TRANSICION_PAGO_INVALIDA';
    end if;
  end if;
  return new;
end;
$$;

create trigger payments_check_status_transition
  before update on public.payments
  for each row execute function public.payments_check_status_transition();

create or replace function public.reservations_check_status_transition()
returns trigger
language plpgsql
as $$
begin
  if new.user_id is distinct from old.user_id or new.reserved_date is distinct from old.reserved_date or new.reserved_time is distinct from old.reserved_time then
    raise exception 'RESERVA_INMUTABLE';
  end if;

  if new.status is distinct from old.status then
    if not (
      (old.status = 'requested' and new.status in ('confirmed', 'rejected', 'cancelled'))
      or (old.status = 'confirmed' and new.status in ('attended', 'cancelled', 'no_show'))
    ) then
      raise exception 'TRANSICION_RESERVA_INVALIDA';
    end if;
  end if;
  return new;
end;
$$;

create trigger reservations_check_status_transition
  before update on public.reservations
  for each row execute function public.reservations_check_status_transition();

-- proteccion de snapshots y auditoria
create or replace function public.order_items_block_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'ORDER_ITEMS_INMUTABLES';
end;
$$;

create trigger order_items_no_update
  before update on public.order_items
  for each row execute function public.order_items_block_mutation();

create trigger order_items_no_delete
  before delete on public.order_items
  for each row execute function public.order_items_block_mutation();

create or replace function public.audit_logs_block_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'AUDIT_LOGS_APPEND_ONLY';
end;
$$;

create trigger audit_logs_no_update
  before update on public.audit_logs
  for each row execute function public.audit_logs_block_mutation();

create trigger audit_logs_no_delete
  before delete on public.audit_logs
  for each row execute function public.audit_logs_block_mutation();

create or replace function public.orders_apply_inventory()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item public.order_items%rowtype;
begin
  if new.status = 'cancelled' and old.status in ('pending', 'confirmed') then
    for v_item in select * from public.order_items where order_id = new.id loop
      if v_item.product_id is not null then
        perform public.release_reserved_inventory(v_item.product_id, v_item.quantity);
        insert into public.stock_movements (product_id, movement_type, quantity_delta, reason, reference_type, reference_id, user_id)
        values (v_item.product_id, 'release', v_item.quantity, 'orden cancelada ' || new.order_number, 'order', new.id, new.customer_id);
      end if;
    end loop;
  elsif new.status = 'cancelled' and old.status in ('processing', 'shipped') then
    for v_item in select * from public.order_items where order_id = new.id loop
      if v_item.product_id is not null then
        perform public.restock_inventory(v_item.product_id, v_item.quantity);
        insert into public.stock_movements (product_id, movement_type, quantity_delta, reason, reference_type, reference_id, user_id)
        values (v_item.product_id, 'return', v_item.quantity, 'orden cancelada ' || new.order_number, 'order', new.id, new.customer_id);
      end if;
    end loop;
  elsif new.status in ('processing', 'shipped') and old.status not in ('processing', 'shipped', 'delivered') then
    for v_item in select * from public.order_items where order_id = new.id loop
      if v_item.product_id is not null then
        perform public.commit_sale_inventory(v_item.product_id, v_item.quantity);
        insert into public.stock_movements (product_id, movement_type, quantity_delta, reason, reference_type, reference_id, user_id)
        values (v_item.product_id, 'sale', -v_item.quantity, 'orden ' || new.order_number, 'order', new.id, new.customer_id);
      end if;
    end loop;
  end if;
  return new;
end;
$$;

create trigger orders_apply_inventory
  after update on public.orders
  for each row execute function public.orders_apply_inventory();

create or replace function public.audit_entity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_action text;
  v_metadata jsonb := '{}'::jsonb;
  v_owner uuid;
begin
  if tg_argv[0] = 'order' then
    v_owner := new.customer_id;
    if tg_op = 'INSERT' then
      v_action := 'order.created';
      v_metadata := jsonb_build_object('order_number', new.order_number, 'grand_total', new.grand_total);
    else
      v_action := 'order.updated';
      v_metadata := jsonb_build_object('status_from', old.status, 'status_to', new.status, 'payment_from', old.payment_status, 'payment_to', new.payment_status);
    end if;
  elsif tg_argv[0] = 'payment' then
    v_owner := null;
    select o.customer_id into v_owner from public.orders o where o.id = new.order_id;
    if tg_op = 'INSERT' then
      v_action := 'payment.created';
      v_metadata := jsonb_build_object('order_id', new.order_id, 'provider', new.provider, 'amount', new.amount);
    else
      v_action := 'payment.updated';
      v_metadata := jsonb_build_object('status_from', old.status, 'status_to', new.status);
    end if;
  else
    v_owner := new.user_id;
    if tg_op = 'INSERT' then
      v_action := 'reservation.created';
      v_metadata := jsonb_build_object('reserved_date', new.reserved_date, 'reserved_time', new.reserved_time, 'party_size', new.party_size);
    else
      v_action := 'reservation.updated';
      v_metadata := jsonb_build_object('status_from', old.status, 'status_to', new.status);
    end if;
  end if;

  insert into public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  values (v_owner, v_action, tg_argv[0], new.id, v_metadata);
  return new;
end;
$$;

create trigger orders_audit
  after insert or update on public.orders
  for each row execute function public.audit_entity('order');

create trigger payments_audit
  after insert or update on public.payments
  for each row execute function public.audit_entity('payment');

create trigger reservations_audit
  after insert or update on public.reservations
  for each row execute function public.audit_entity('reservation');

create or replace function public.payments_sync_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'paid' then
    update public.orders set payment_status = 'paid' where id = new.order_id;
  elsif new.status in ('partially_refunded', 'refunded') then
    update public.orders set payment_status = new.status where id = new.order_id;
  elsif new.status = 'authorized' then
    update public.orders set payment_status = 'authorized' where id = new.order_id and payment_status = 'pending';
  elsif new.status = 'failed' then
    update public.orders set payment_status = 'failed' where id = new.order_id and payment_status = 'pending';
  end if;
  return new;
end;
$$;

create trigger payments_sync_order
  after insert or update on public.payments
  for each row execute function public.payments_sync_order();

-- operaciones criticas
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
  v_reference record;
  v_totals public.order_totals;
begin
  if p_customer_id is null then
    raise exception 'AUTH_REQUIRED';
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

create or replace function public.cancel_my_order(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  select * into v_order
  from public.orders
  where id = p_order_id and customer_id = auth.uid()
  for update;

  if not found then
    raise exception 'ORDEN_NO_ENCONTRADA';
  end if;
  if v_order.status not in ('pending', 'confirmed', 'processing') then
    raise exception 'ORDEN_NO_CANCELABLE';
  end if;

  update public.orders set status = 'cancelled' where id = p_order_id returning * into v_order;
  return v_order;
end;
$$;

create or replace function public.admin_update_order_status(p_order_id uuid, p_status public.order_status)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  if not public.has_staff_access(auth.uid()) then
    raise exception 'ACCESO_DENEGADO';
  end if;

  update public.orders
  set status = p_status,
      fulfillment_status = case
        when p_status in ('processing') then 'processing'
        when p_status in ('shipped') then 'shipped'
        when p_status = 'delivered' then 'delivered'
        when p_status = 'cancelled' then 'cancelled'
        else fulfillment_status
      end
  where id = p_order_id
  returning * into v_order;

  if not found then
    raise exception 'ORDEN_NO_ENCONTRADA';
  end if;
  return v_order;
end;
$$;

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

create or replace function public.cancel_my_reservation(p_reservation_id uuid)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_res public.reservations;
begin
  select * into v_res
  from public.reservations
  where id = p_reservation_id and user_id = auth.uid()
  for update;

  if not found then
    raise exception 'RESERVA_NO_ENCONTRADA';
  end if;
  if v_res.status not in ('requested', 'confirmed') then
    raise exception 'RESERVA_NO_CANCELABLE';
  end if;

  update public.reservations set status = 'cancelled' where id = p_reservation_id returning * into v_res;
  return v_res;
end;
$$;

create or replace function public.admin_update_reservation_status(p_reservation_id uuid, p_status public.reservation_status)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_res public.reservations;
begin
  if not public.has_staff_access(auth.uid()) then
    raise exception 'ACCESO_DENEGADO';
  end if;

  update public.reservations set status = p_status where id = p_reservation_id returning * into v_res;

  if not found then
    raise exception 'RESERVA_NO_ENCONTRADA';
  end if;
  return v_res;
end;
$$;

-- permisos de ejecucion
revoke execute on function public.reserve_inventory(uuid, integer) from public, anon, authenticated;
grant execute on function public.reserve_inventory(uuid, integer) to service_role;
revoke execute on function public.create_order(uuid, uuid, jsonb, char, numeric, numeric, numeric, text, text) from public, anon;
grant execute on function public.create_order(uuid, uuid, jsonb, char, numeric, numeric, numeric, text, text) to authenticated;
revoke execute on function public.cancel_my_order(uuid) from public, anon;
grant execute on function public.cancel_my_order(uuid) to authenticated;
revoke execute on function public.admin_update_order_status(uuid, public.order_status) from public, anon;
grant execute on function public.admin_update_order_status(uuid, public.order_status) to authenticated;
revoke execute on function public.create_reservation(uuid, uuid, date, time, integer, text, text, text, text) from public, anon;
grant execute on function public.create_reservation(uuid, uuid, date, time, integer, text, text, text, text) to authenticated;
revoke execute on function public.cancel_my_reservation(uuid) from public, anon;
grant execute on function public.cancel_my_reservation(uuid) to authenticated;
revoke execute on function public.admin_update_reservation_status(uuid, public.reservation_status) from public, anon;
grant execute on function public.admin_update_reservation_status(uuid, public.reservation_status) to authenticated;