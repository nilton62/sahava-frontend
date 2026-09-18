-- migracion: indices

create index categories_active_sort_idx on public.categories (active, sort_order);

create index products_category_id_idx on public.products (category_id);
create index products_active_sort_idx on public.products (active, featured);

create index product_prices_product_currency_start_idx on public.product_prices (product_id, currency, starts_at desc);
create index product_prices_active_idx on public.product_prices (product_id, active);

create index product_images_product_sort_idx on public.product_images (product_id, sort_order);

create index stock_movements_product_created_idx on public.stock_movements (product_id, created_at desc);
create index stock_movements_reference_idx on public.stock_movements (reference_type, reference_id);

create index addresses_user_id_idx on public.addresses (user_id);

create index cart_items_cart_id_idx on public.cart_items (cart_id);

create index orders_customer_created_idx on public.orders (customer_id, created_at desc);
create index orders_status_idx on public.orders (status);
create index orders_payment_status_idx on public.orders (payment_status);
create index orders_fulfillment_status_idx on public.orders (fulfillment_status);

create index order_items_order_id_idx on public.order_items (order_id);

create index payments_order_id_idx on public.payments (order_id);
create index payments_status_idx on public.payments (status, created_at);

create index reservation_slots_active_start_idx on public.reservation_slots (active, starts_at);
create index reservations_user_status_idx on public.reservations (user_id, status);
create index reservations_date_status_idx on public.reservations (reserved_date, status);

create index page_sections_page_sort_idx on public.page_sections (page_id, sort_order);
create index faqs_active_sort_idx on public.faqs (active, sort_order);
create index testimonials_active_sort_idx on public.testimonials (active, sort_order);
create index contact_requests_status_created_idx on public.contact_requests (status, created_at);

create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id, created_at);
create index notifications_user_read_idx on public.notifications (user_id, read_at);