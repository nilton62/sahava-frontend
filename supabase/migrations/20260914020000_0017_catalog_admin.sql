-- migracion: catalog admin hardening (policies admin-only + constraints + RPCs + auditoria)

-- 1) Estrechar escrituras del catalogo a rol admin (superadmin singleton).
drop policy if exists categories_staff_all on public.categories;
drop policy if exists products_staff_all on public.products;
drop policy if exists product_prices_staff_all on public.product_prices;
drop policy if exists product_images_staff_all on public.product_images;
drop policy if exists inventory_staff_all on public.inventory;
drop policy if exists stock_movements_staff_select on public.stock_movements;
drop policy if exists stock_movements_staff_insert on public.stock_movements;

create policy categories_admin_all on public.categories
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy products_admin_all on public.products
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy product_prices_admin_all on public.product_prices
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy product_images_admin_all on public.product_images
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy inventory_admin_all on public.inventory
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy stock_movements_admin_select on public.stock_movements
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy stock_movements_admin_insert on public.stock_movements
  for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));

-- 2) Constraints de integridad de precios.
-- Evita ventanas duplicadas de precio para el mismo producto/moneda (dobles clicks).
create unique index if not exists product_prices_window_uniq
  on public.product_prices (product_id, currency, starts_at);

-- 3) Auditoria automatica de mutaciones de catalogo (append-only en audit_logs).
create or replace function public.audit_catalog()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_action text;
  v_meta jsonb;
  v_entity text := tg_argv[0];
  v_label text;
begin
  v_label := coalesce(new.name, old.name, new.slug, old.slug, new.sku, old.sku)::text;
  if tg_op = 'INSERT' then
    v_action := v_entity || '.created';
    v_meta := jsonb_build_object('label', v_label, 'active', new.active);
  elsif tg_op = 'UPDATE' then
    v_action := v_entity || '.updated';
    v_meta := jsonb_build_object('label', v_label, 'active_from', old.active, 'active_to', new.active);
  else
    v_action := v_entity || '.deleted';
    v_meta := jsonb_build_object('label', v_label);
  end if;

  insert into public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), v_action, v_entity, coalesce(new.id, old.id), v_meta);
  return coalesce(new, old);
end;
$$;

create trigger categories_audit after insert or update or delete on public.categories
  for each row execute function public.audit_catalog('category');
create trigger products_audit after insert or update or delete on public.products
  for each row execute function public.audit_catalog('product');
create trigger product_prices_audit after insert or update or delete on public.product_prices
  for each row execute function public.audit_catalog('product_price');
create trigger product_images_audit after insert or update or delete on public.product_images
  for each row execute function public.audit_catalog('product_image');
create trigger inventory_audit after insert or update or delete on public.inventory
  for each row execute function public.audit_catalog('inventory');

-- 4) RPCs admin-only (validacion + idempotencia + transaccional).
create or replace function public.catalog_admin_upsert_price(
  p_price_id uuid default null,
  p_product_id uuid default null,
  p_currency char(3) default 'PEN',
  p_regular_amount numeric(12,2) default 0,
  p_sale_amount numeric(12,2) default null,
  p_starts_at timestamptz default null,
  p_ends_at timestamptz default null,
  p_active boolean default true
)
returns public.product_prices
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.product_prices;
  v_starts timestamptz := coalesce(p_starts_at, now());
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;
  if p_product_id is null then
    raise exception 'PRODUCTO_REQUERIDO';
  end if;
  if p_regular_amount < 0 then
    raise exception 'PRECIO_INVALIDO';
  end if;
  if p_sale_amount is not null and (p_sale_amount < 0 or p_sale_amount > p_regular_amount) then
    raise exception 'PRECIO_INVALIDO';
  end if;
  if p_ends_at is not null and v_starts > p_ends_at then
    raise exception 'PERIODO_INVALIDO';
  end if;

  if p_price_id is not null then
    update public.product_prices pp
    set currency = p_currency,
        regular_amount = p_regular_amount,
        sale_amount = p_sale_amount,
        starts_at = v_starts,
        ends_at = p_ends_at,
        active = p_active
    where pp.id = p_price_id and pp.product_id = p_product_id
    returning * into v_row;
    if v_row.id is null then
      raise exception 'PRECIO_NO_ENCONTRADO';
    end if;
    return v_row;
  end if;

  insert into public.product_prices (product_id, currency, regular_amount, sale_amount, starts_at, ends_at, active)
  values (p_product_id, p_currency, p_regular_amount, p_sale_amount, v_starts, p_ends_at, p_active)
  returning * into v_row;
  return v_row;
end;
$$;

create or replace function public.catalog_admin_delete_price(p_price_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;
  update public.product_prices set active = false where id = p_price_id;
end;
$$;

create or replace function public.catalog_admin_adjust_inventory(
  p_product_id uuid,
  p_delta integer,
  p_reason text,
  p_movement_type public.stock_movement_type default 'adjustment'
)
returns public.inventory
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.inventory%rowtype;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;
  if p_product_id is null then
    raise exception 'PRODUCTO_REQUERIDO';
  end if;
  if p_delta = 0 then
    raise exception 'DELTA_INVALIDO';
  end if;
  if p_reason is null or char_length(trim(p_reason)) = 0 then
    raise exception 'MOTIVO_REQUERIDO';
  end if;
  if p_movement_type not in ('adjustment', 'purchase', 'return') then
    raise exception 'TIPO_MOVIMIENTO_INVALIDO';
  end if;

  select * into v_inv from public.inventory where product_id = p_product_id for update;
  if not found then
    insert into public.inventory (product_id, track_inventory, stock_quantity, reserved_quantity, low_stock_threshold)
    values (p_product_id, false, 0, 0, 5)
    returning * into v_inv;
  end if;

  if v_inv.stock_quantity - v_inv.reserved_quantity + p_delta < 0 then
    raise exception 'STOCK_NEGATIVO';
  end if;

  update public.inventory
  set stock_quantity = stock_quantity + p_delta
  where id = v_inv.id
  returning * into v_inv;

  insert into public.stock_movements (product_id, movement_type, quantity_delta, reason, reference_type, user_id)
  values (p_product_id, p_movement_type, p_delta, p_reason, 'inventory', auth.uid());

  return v_inv;
end;
$$;

create or replace function public.catalog_admin_set_inventory_tracking(
  p_product_id uuid,
  p_track boolean,
  p_low_stock_threshold integer default null
)
returns public.inventory
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.inventory%rowtype;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;
  if p_product_id is null then
    raise exception 'PRODUCTO_REQUERIDO';
  end if;
  if p_low_stock_threshold is not null and p_low_stock_threshold < 0 then
    raise exception 'THRESHOLD_INVALIDO';
  end if;

  select * into v_inv from public.inventory where product_id = p_product_id for update;
  if not found then
    insert into public.inventory (product_id, track_inventory, stock_quantity, reserved_quantity, low_stock_threshold)
    values (p_product_id, p_track, 0, 0, coalesce(p_low_stock_threshold, 5))
    returning * into v_inv;
  else
    update public.inventory
    set track_inventory = p_track,
        low_stock_threshold = coalesce(p_low_stock_threshold, low_stock_threshold)
    where id = v_inv.id
    returning * into v_inv;
  end if;

  return v_inv;
end;
$$;

create or replace function public.catalog_admin_delete_product(p_product_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_has_orders boolean;
  v_has_movements boolean;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;

  select exists (select 1 from public.order_items where product_id = p_product_id) into v_has_orders;
  select exists (select 1 from public.stock_movements where product_id = p_product_id) into v_has_movements;

  if v_has_orders or v_has_movements then
    update public.products set active = false where id = p_product_id;
    return 'archived';
  end if;

  delete from public.products where id = p_product_id;
  return 'deleted';
end;
$$;

create or replace function public.catalog_admin_delete_category(p_category_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;
  if exists (select 1 from public.products where category_id = p_category_id) then
    raise exception 'CATEGORIA_EN_USO';
  end if;
  delete from public.categories where id = p_category_id;
end;
$$;

create or replace function public.catalog_admin_set_product_images(p_product_id uuid, p_images jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_image jsonb;
  v_url text;
  v_idx integer := 0;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;
  if p_product_id is null then
    raise exception 'PRODUCTO_REQUERIDO';
  end if;
  if jsonb_typeof(p_images) <> 'array' then
    raise exception 'IMAGENES_INVALIDAS';
  end if;

  delete from public.product_images where product_id = p_product_id;

  for v_image in select * from jsonb_array_elements(p_images)
  loop
    v_url := v_image ->> 'url';
    if v_url is null or char_length(trim(v_url)) = 0 then
      continue;
    end if;
    v_idx := v_idx + 1;
    insert into public.product_images (product_id, url, alt, sort_order)
    values (p_product_id, trim(v_url), v_image ->> 'alt', v_idx - 1);
  end loop;
end;
$$;

-- 5) permisos de ejecucion (nunca anon; solo authenticated con rol verificado dentro del RPC).
revoke execute on function public.catalog_admin_upsert_price(uuid, uuid, char, numeric, numeric, timestamptz, timestamptz, boolean) from public, anon;
grant execute on function public.catalog_admin_upsert_price(uuid, uuid, char, numeric, numeric, timestamptz, timestamptz, boolean) to authenticated;
revoke execute on function public.catalog_admin_delete_price(uuid) from public, anon;
grant execute on function public.catalog_admin_delete_price(uuid) to authenticated;
revoke execute on function public.catalog_admin_adjust_inventory(uuid, integer, text, public.stock_movement_type) from public, anon;
grant execute on function public.catalog_admin_adjust_inventory(uuid, integer, text, public.stock_movement_type) to authenticated;
revoke execute on function public.catalog_admin_set_inventory_tracking(uuid, boolean, integer) from public, anon;
grant execute on function public.catalog_admin_set_inventory_tracking(uuid, boolean, integer) to authenticated;
revoke execute on function public.catalog_admin_delete_product(uuid) from public, anon;
grant execute on function public.catalog_admin_delete_product(uuid) to authenticated;
revoke execute on function public.catalog_admin_delete_category(uuid) from public, anon;
grant execute on function public.catalog_admin_delete_category(uuid) to authenticated;
revoke execute on function public.catalog_admin_set_product_images(uuid, jsonb) from public, anon;
grant execute on function public.catalog_admin_set_product_images(uuid, jsonb) to authenticated;