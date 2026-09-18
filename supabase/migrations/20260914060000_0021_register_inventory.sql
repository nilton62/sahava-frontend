-- migracion: registrar inventario (crear fila inicial con stock + tracking)

create or replace function public.catalog_admin_register_inventory(
  p_product_id uuid,
  p_initial_stock integer default 0,
  p_low_stock_threshold integer default 5,
  p_track boolean default true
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
  if p_initial_stock < 0 then
    raise exception 'CANTIDAD_INVALIDA';
  end if;
  if p_low_stock_threshold < 0 then
    raise exception 'THRESHOLD_INVALIDO';
  end if;

  select * into v_inv from public.inventory where product_id = p_product_id for update;
  if found then
    raise exception 'INVENTARIO_YA_EXISTE';
  end if;

  insert into public.inventory (product_id, track_inventory, stock_quantity, reserved_quantity, low_stock_threshold)
  values (p_product_id, p_track, p_initial_stock, 0, p_low_stock_threshold)
  returning * into v_inv;

  if p_initial_stock > 0 then
    insert into public.stock_movements (product_id, movement_type, quantity_delta, reason, reference_type, user_id)
    values (p_product_id, 'purchase', p_initial_stock, 'Registro inicial de inventario', 'inventory', auth.uid());
  end if;

  return v_inv;
end;
$$;

revoke execute on function public.catalog_admin_register_inventory(uuid, integer, integer, boolean) from public, anon;
grant execute on function public.catalog_admin_register_inventory(uuid, integer, integer, boolean) to authenticated;
