-- Permite transición directa pending → paid en pagos offline (Yape/Plin/transferencia/efectivo)
-- Los triggers originales solo permitían pending → authorized → paid (flujo de pasarela),
-- pero los pagos manuales se registran directamente como pagados.

-- 1) Orders: permitir pending → paid directo
create or replace function public.orders_check_status_transition()
returns trigger
language plpgsql
as $$
begin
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
      (old.payment_status = 'pending' and new.payment_status in ('authorized', 'paid', 'failed'))
      or (old.payment_status = 'authorized' and new.payment_status in ('paid', 'failed'))
      or (old.payment_status = 'paid' and new.payment_status in ('partially_refunded', 'refunded'))
    ) then
      raise exception 'TRANSICION_PAGO_INVALIDA';
    end if;
  end if;

  return new;
end;
$$;

-- 2) Payments: permitir pending → paid directo
create or replace function public.payments_check_status_transition()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    if not (
      (old.status = 'pending' and new.status in ('authorized', 'paid', 'failed'))
      or (old.status = 'authorized' and new.status in ('paid', 'failed'))
      or (old.status = 'paid' and new.status in ('partially_refunded', 'refunded'))
    ) then
      raise exception 'TRANSICION_PAGO_INVALIDA';
    end if;
  end if;
  return new;
end;
$$;
