-- Eliminación completa de productos: cascade en stock_movements + delete siempre hard
-- Antes: stock_movements usaba on delete restrict, lo que bloqueaba la eliminación.
-- El RPC solo archivaba (active=false) si había historial. Ahora siempre elimina.

-- 1) Cambiar FK de stock_movements: restrict → cascade
alter table public.stock_movements
  drop constraint stock_movements_product_id_fkey,
  add constraint stock_movements_product_id_fkey
    foreign key (product_id) references public.products(id) on delete cascade;

-- 2) Simplificar catalog_admin_delete_product: siempre hard delete
create or replace function public.catalog_admin_delete_product(p_product_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'ACCESO_DENEGADO';
  end if;

  delete from public.products where id = p_product_id;
  return 'deleted';
end;
$$;
