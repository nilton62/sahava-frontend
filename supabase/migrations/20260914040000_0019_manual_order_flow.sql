-- migracion: flujo manual de pedidos (sin pasarela)
-- contacto/entrega persistidos, confirmacion asistida, pago interno y expiracion de pendientes.

-- 1) orders: seguimiento de confirmacion + snapshot de contacto/entrega
alter table public.orders
  add column if not exists confirmed_at timestamptz,
  add column if not exists confirmed_by uuid references public.profiles(id) on delete set null,
  add column if not exists contact_attempts integer not null default 0,
  add column if not exists last_contact_at timestamptz,
  add column if not exists cancellation_reason text,
  add column if not exists contact_name text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists shipping_address jsonb;

create index if not exists orders_status_created_idx
  on public.orders (status, created_at);

-- 2) payments: metodo de pago interno (sin pasarela)
alter table public.payments
  add column if not exists method text;

alter table public.payments
  drop constraint if exists payments_method_check;
alter table public.payments
  add constraint payments_method_check
  check (method is null or method in ('yape', 'plin', 'transferencia', 'efectivo', 'otro'));

-- 3) create_order: el pedido es una solicitud; persiste contacto/entrega, sin pago,
--    y calcula envio/impuestos en el servidor (el browser no es autoridad de totales).
drop function if exists public.create_order(uuid, uuid, jsonb, char, numeric, numeric, numeric, text, text);

create or replace function public.create_order(
  p_items jsonb,
  p_currency char(3) default 'PEN',
  p_contact_name text default null,
  p_contact_email text default null,
  p_contact_phone text default null,
  p_shipping_address jsonb default null,
  p_notes text default null,
  p_idempotency_key text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid := auth.uid();
  v_order public.orders;
  v_existing public.orders;
  v_item jsonb;
  v_product_id uuid;
  v_qty integer;
  v_totals public.order_totals;
  v_shipping numeric(12,2);
  v_tax numeric(12,2);
begin
  if v_customer_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if p_idempotency_key is not null then
    select * into v_existing
    from public.orders
    where idempotency_key = p_idempotency_key and customer_id = v_customer_id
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

  -- subtotal autoritativo en servidor; luego reglas de envio/IGV server-side.
  v_totals := public.calculate_order_totals(p_items, 0, 0, 0, p_currency);
  v_shipping := case when v_totals.subtotal >= 150 then 0 else 15 end;
  v_tax := round(v_totals.subtotal * 0.18, 2);
  v_totals := public.calculate_order_totals(p_items, v_shipping, v_tax, 0, p_currency);

  insert into public.orders (
    customer_id, currency, subtotal, discount_total, shipping_total, tax_total, grand_total,
    idempotency_key, notes,
    contact_name, contact_email, contact_phone, shipping_address
  )
  values (
    v_customer_id, p_currency, v_totals.subtotal, v_totals.discount_total, v_totals.shipping_total,
    v_totals.tax_total, v_totals.grand_total, p_idempotency_key, p_notes,
    p_contact_name, p_contact_email, p_contact_phone, p_shipping_address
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
    values (v_product_id, 'reservation', v_qty, 'orden ' || v_order.order_number, 'order', v_order.id, v_customer_id);
  end loop;

  -- sin pasarela: no se crea fila de pago; el pago interno se registra al cobrar.
  return v_order;
end;
$$;

-- 4) confirmar pedido (agente)
create or replace function public.admin_confirm_order(p_order_id uuid)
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

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'PEDIDO_NO_ENCONTRADO';
  end if;
  if v_order.status <> 'pending' then
    raise exception 'PEDIDO_NO_CONFIRMABLE';
  end if;

  update public.orders
  set status = 'confirmed',
      confirmed_at = now(),
      confirmed_by = auth.uid()
  where id = p_order_id
  returning * into v_order;

  return v_order;
end;
$$;

-- 5) registrar pago interno (Yape/Plin/transferencia/efectivo)
create or replace function public.admin_register_offline_payment(
  p_order_id uuid,
  p_method text,
  p_amount numeric(12,2),
  p_reference text default null,
  p_paid_at timestamptz default now()
)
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
  if p_method is null or p_method not in ('yape', 'plin', 'transferencia', 'efectivo', 'otro') then
    raise exception 'METODO_INVALIDO';
  end if;
  if p_amount is null or p_amount < 0 then
    raise exception 'MONTO_INVALIDO';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'PEDIDO_NO_ENCONTRADO';
  end if;
  if v_order.payment_status = 'paid' then
    return v_order;
  end if;

  update public.payments
  set provider = 'manual',
      status = 'paid',
      method = p_method,
      amount = p_amount,
      currency = v_order.currency,
      reference = p_reference,
      paid_at = coalesce(p_paid_at, now())
  where id = (
    select id from public.payments where order_id = p_order_id order by created_at asc limit 1
  );

  if not found then
    insert into public.payments (order_id, provider, status, method, amount, currency, reference, paid_at)
    values (p_order_id, 'manual', 'paid', p_method, p_amount, v_order.currency, p_reference, coalesce(p_paid_at, now()));
  end if;

  update public.orders
  set payment_status = 'paid'
  where id = p_order_id
  returning * into v_order;

  return v_order;
end;
$$;

-- 6) registrar intento de contacto (WhatsApp / llamada)
create or replace function public.admin_log_contact_attempt(
  p_order_id uuid,
  p_channel text,
  p_result text default 'contactado'
)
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
  if p_channel is null or p_channel not in ('whatsapp', 'llamada') then
    raise exception 'CANAL_INVALIDO';
  end if;

  update public.orders
  set contact_attempts = contact_attempts + 1,
      last_contact_at = now()
  where id = p_order_id
  returning * into v_order;

  if not found then
    raise exception 'PEDIDO_NO_ENCONTRADO';
  end if;

  return v_order;
end;
$$;

-- 7) cancelar pedido con motivo (libera stock via trigger orders_apply_inventory)
create or replace function public.admin_cancel_order(p_order_id uuid, p_reason text default null)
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

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'PEDIDO_NO_ENCONTRADO';
  end if;
  if v_order.status not in ('pending', 'confirmed', 'processing') then
    raise exception 'PEDIDO_NO_CANCELABLE';
  end if;

  update public.orders
  set status = 'cancelled',
      cancellation_reason = p_reason
  where id = p_order_id
  returning * into v_order;

  return v_order;
end;
$$;

-- 8) expiracion de pedidos pendientes sin confirmar (job de mantenimiento)
create or replace function public.expire_stale_pending_orders(p_hours integer default 24)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_count integer := 0;
begin
  if p_hours is null or p_hours < 1 then
    raise exception 'HORAS_INVALIDAS';
  end if;

  for v_order in
    select * from public.orders
    where status = 'pending'
      and created_at < now() - make_interval(hours => p_hours)
    for update
  loop
    update public.orders
    set status = 'cancelled',
        cancellation_reason = 'expirado sin confirmar'
    where id = v_order.id;
    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

-- 9) permisos de ejecucion
revoke execute on function public.create_order(jsonb, char, text, text, text, jsonb, text, text) from public, anon;
grant execute on function public.create_order(jsonb, char, text, text, text, jsonb, text, text) to authenticated;

revoke execute on function public.admin_confirm_order(uuid) from public, anon;
grant execute on function public.admin_confirm_order(uuid) to authenticated;

revoke execute on function public.admin_register_offline_payment(uuid, text, numeric, text, timestamptz) from public, anon;
grant execute on function public.admin_register_offline_payment(uuid, text, numeric, text, timestamptz) to authenticated;

revoke execute on function public.admin_log_contact_attempt(uuid, text, text) from public, anon;
grant execute on function public.admin_log_contact_attempt(uuid, text, text) to authenticated;

revoke execute on function public.admin_cancel_order(uuid, text) from public, anon;
grant execute on function public.admin_cancel_order(uuid, text) to authenticated;

revoke execute on function public.expire_stale_pending_orders(integer) from public, anon, authenticated;
grant execute on function public.expire_stale_pending_orders(integer) to service_role;
