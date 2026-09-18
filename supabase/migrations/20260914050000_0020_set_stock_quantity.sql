-- migracion: set stock quantity directo (editar stock sin calcular delta)

create or replace function public.catalog_admin_set_stock_quantity(
  p_product_id uuid,
  p_new_quantity integer,
  p_reason text
)
returns public.inventory
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.inventory%rowtype;
  v_delta integer;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;
  if p_product_id is null then
    raise exception 'PRODUCTO_REQUERIDO';
  end if;
  if p_new_quantity < 0 then
    raise exception 'CANTIDAD_INVALIDA';
  end if;
  if p_reason is null or char_length(trim(p_reason)) = 0 then
    raise exception 'MOTIVO_REQUERIDO';
  end if;

  select * into v_inv from public.inventory where product_id = p_product_id for update;
  if not found then
    insert into public.inventory (product_id, track_inventory, stock_quantity, reserved_quantity, low_stock_threshold)
    values (p_product_id, true, p_new_quantity, 0, 5)
    returning * into v_inv;
    v_delta := p_new_quantity;
  else
    v_delta := p_new_quantity - v_inv.stock_quantity;
    if v_delta = 0 then
      return v_inv;
    end if;
    if v_inv.stock_quantity - v_inv.reserved_quantity + v_delta < 0 then
      raise exception 'STOCK_DEBAJO_RESERVADO (reservado: %)', v_inv.reserved_quantity;
    end if;
    update public.inventory
    set stock_quantity = p_new_quantity
    where id = v_inv.id
    returning * into v_inv;
  end if;

  insert into public.stock_movements (product_id, movement_type, quantity_delta, reason, reference_type, user_id)
  values (p_product_id, 'adjustment', v_delta, p_reason, 'inventory', auth.uid());

  return v_inv;
end;
$$;

revoke execute on function public.catalog_admin_set_stock_quantity(uuid, integer, text) from public, anon;
grant execute on function public.catalog_admin_set_stock_quantity(uuid, integer, text) to authenticated;
