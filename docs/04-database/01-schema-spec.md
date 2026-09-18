# Database Schema

## Tables
profiles
user_roles
categories
products
product_prices
product_images
inventory
stock_movements
addresses
carts
cart_items
orders
order_items
payments
reservations
reservation_slots
pages
page_sections
testimonials
faqs
contact_requests
notifications
audit_logs

## Conventions
UUID PK, timestamptz, snake_case, created_at/updated_at, FK explícitas.

## Product
id, sku, slug, name, short_description, description, category_id, active, featured.

## ProductPrice
product_id, currency, regular_amount numeric(12,2), sale_amount nullable, starts_at, ends_at.

## Order
order_number, customer_id, status, currency, subtotal, discount_total, shipping_total, tax_total, grand_total, payment_status, fulfillment_status, notes.

## OrderItem
order_id, product_id nullable, sku_snapshot, name_snapshot, unit_price, quantity, line_total.

## Inventory
product_id, track_inventory, stock_quantity, reserved_quantity, low_stock_threshold.
