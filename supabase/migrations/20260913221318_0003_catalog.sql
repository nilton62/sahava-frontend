-- migracion: catalogo (categories, products, product_prices, product_images)

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug citext not null unique,
  name text not null,
  short_description text,
  description text,
  sort_order smallint not null default 0,
  active boolean not null default true,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  slug citext not null unique,
  name text not null,
  short_description text,
  description text,
  origin text,
  attributes jsonb not null default '{}'::jsonb,
  category_id uuid not null references public.categories(id) on delete restrict,
  active boolean not null default true,
  featured boolean not null default false,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_prices (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  currency char(3) not null default 'PEN',
  regular_amount numeric(12,2) not null check (regular_amount >= 0),
  sale_amount numeric(12,2) check (sale_amount is null or sale_amount >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_prices_sale_le_regular check (sale_amount is null or sale_amount <= regular_amount),
  constraint product_prices_period_valid check (ends_at is null or starts_at <= ends_at)
);

create trigger product_prices_set_updated_at
  before update on public.product_prices
  for each row execute function public.set_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text,
  sort_order smallint not null default 0
);