-- migracion: fix calculate_order_totals (42804 returned record type mismatch)
-- plpgsql no preserva el typmod numeric(12,2) en variables/parametros; al devolver
-- el tipo compuesto public.order_totals Postgres exige coincidencia exacta de tipos.
-- Se fuerzan casts explicitos a numeric(12,2) en cada columna.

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
    v_subtotal::numeric(12,2),
    p_discount_total::numeric(12,2),
    p_shipping_total::numeric(12,2),
    p_tax_total::numeric(12,2),
    (v_subtotal - p_discount_total + p_shipping_total + p_tax_total)::numeric(12,2)
  );
end;
$$;
