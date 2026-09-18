-- migracion: inventario (inventory, stock_movements)

create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products(id) on delete cascade,
  track_inventory boolean not null default true,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  available_quantity integer generated always as (stock_quantity - reserved_quantity) stored,
  constraint inventory_available_not_negative check (stock_quantity - reserved_quantity >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger inventory_set_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  movement_type public.stock_movement_type not null,
  quantity_delta integer not null check (quantity_delta <> 0),
  reason text,
  reference_type text,
  reference_id uuid,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);