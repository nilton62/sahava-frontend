-- migracion: RLS (habilita en todas las tablas + policies publico/cliente/staff/admin)

create or replace function public.has_role(requesting_user_id uuid, _role public.role_name)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = requesting_user_id and ur.role = _role
  );
$$;

create or replace function public.has_staff_access(requesting_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(requesting_user_id, 'staff') or public.has_role(requesting_user_id, 'admin');
$$;

-- identity
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated using (id = auth.uid());
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_read on public.profiles
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create policy user_roles_select_own on public.user_roles
  for select to authenticated using (user_id = auth.uid());
create policy user_roles_admin_all on public.user_roles
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- catalogo (lectura publica)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_prices enable row level security;
alter table public.product_images enable row level security;

create policy categories_public_read on public.categories
  for select to anon, authenticated using (active);
create policy products_public_read on public.products
  for select to anon, authenticated using (active);
create policy product_prices_public_read on public.product_prices
  for select to anon, authenticated
  using (active and starts_at <= now() and (ends_at is null or ends_at > now()));
create policy product_images_public_read on public.product_images
  for select to anon, authenticated
  using (exists (
    select 1 from public.products p where p.id = product_id and p.active
  ));

-- inventario (solo staff)
alter table public.inventory enable row level security;
alter table public.stock_movements enable row level security;

create policy inventory_staff_all on public.inventory
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy stock_movements_staff_select on public.stock_movements
  for select to authenticated using (public.has_staff_access(auth.uid()));

-- comercio (cliente propio)
alter table public.addresses enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

create policy addresses_all_own on public.addresses
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy carts_all_own on public.carts
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy cart_items_all_own on public.cart_items
  for all to authenticated
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

create policy orders_select_own on public.orders
  for select to authenticated using (customer_id = auth.uid());

create policy order_items_select_own on public.order_items
  for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));

create policy payments_select_own on public.payments
  for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));

-- reservas (cliente propio)
alter table public.reservation_slots enable row level security;
alter table public.reservations enable row level security;

create policy reservation_slots_public_read on public.reservation_slots
  for select to anon, authenticated using (active);
create policy reservations_select_own on public.reservations
  for select to authenticated using (user_id = auth.uid());

-- contenido (publica si publicado/activo)
alter table public.pages enable row level security;
alter table public.page_sections enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.contact_requests enable row level security;

create policy pages_public_read on public.pages
  for select to anon, authenticated using (published);
create policy page_sections_public_read on public.page_sections
  for select to anon, authenticated
  using (active and exists (select 1 from public.pages p where p.id = page_id and p.published));
create policy testimonials_public_read on public.testimonials
  for select to anon, authenticated using (active);
create policy faqs_public_read on public.faqs
  for select to anon, authenticated using (active);
create policy contact_requests_insert_public on public.contact_requests
  for insert to anon, authenticated with check (true);

-- auditoria y notificaciones
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;

create policy audit_logs_admin_select on public.audit_logs
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create policy notifications_select_own on public.notifications
  for select to authenticated using (user_id = auth.uid());
create policy notifications_update_own on public.notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- acceso staff/admin a operaciones
create policy categories_staff_all on public.categories
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy products_staff_all on public.products
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy product_prices_staff_all on public.product_prices
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy product_images_staff_all on public.product_images
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy stock_movements_staff_insert on public.stock_movements
  for insert to authenticated with check (public.has_staff_access(auth.uid()));
create policy orders_staff_all on public.orders
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy order_items_staff_all on public.order_items
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy payments_staff_all on public.payments
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy reservation_slots_staff_all on public.reservation_slots
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy reservations_staff_all on public.reservations
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy pages_staff_all on public.pages
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy page_sections_staff_all on public.page_sections
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy testimonials_staff_all on public.testimonials
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy faqs_staff_all on public.faqs
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy contact_requests_staff_all on public.contact_requests
  for all to authenticated using (public.has_staff_access(auth.uid())) with check (public.has_staff_access(auth.uid()));
create policy notifications_staff_insert on public.notifications
  for insert to authenticated with check (public.has_staff_access(auth.uid()));