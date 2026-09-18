-- Permitir que order_items.product_id se ponga en NULL cuando se elimina un producto
-- (FK on delete set null). Los triggers anteriores bloqueaban TODO update/delete.

drop trigger if exists order_items_no_update on public.order_items;
drop trigger if exists order_items_no_delete on public.order_items;

create or replace function public.order_items_block_mutation()
returns trigger
language plpgsql
as $$
begin
  -- Allow SET NULL on product_id (product deletion cascade)
  if TG_OP = 'UPDATE' and new.product_id is distinct from old.product_id and new.product_id is null then
    return new;
  end if;
  raise exception 'ORDER_ITEMS_INMUTABLES';
end;
$$;

create trigger order_items_no_update
  before update on public.order_items
  for each row execute function public.order_items_block_mutation();

create trigger order_items_no_delete
  before delete on public.order_items
  for each row execute function public.order_items_block_mutation();
