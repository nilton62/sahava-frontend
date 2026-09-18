-- migracion: extensions + tipos base
create extension if not exists citext;

create type public.order_status as enum ('pending','confirmed','processing','shipped','delivered','cancelled');
create type public.fulfillment_status as enum ('pending','processing','shipped','delivered','cancelled');
create type public.payment_status as enum ('pending','authorized','paid','failed','partially_refunded','refunded');
create type public.reservation_status as enum ('requested','confirmed','attended','rejected','cancelled','no_show');
create type public.stock_movement_type as enum ('purchase','sale','reservation','release','adjustment','return');
create type public.role_name as enum ('customer','staff','admin');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;