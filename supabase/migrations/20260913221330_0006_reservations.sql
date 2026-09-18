-- migracion: reservas (reservation_slots, reservations)

create table public.reservation_slots (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  capacity integer not null default 1 check (capacity > 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reservation_slots_period_valid check (ends_at is null or starts_at <= ends_at)
);

create trigger reservation_slots_set_updated_at
  before update on public.reservation_slots
  for each row execute function public.set_updated_at();

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  slot_id uuid references public.reservation_slots(id) on delete set null,
  reserved_date date not null,
  reserved_time time not null,
  party_size integer not null check (party_size > 0),
  status public.reservation_status not null default 'requested',
  full_name text not null,
  email citext not null,
  phone text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger reservations_set_updated_at
  before update on public.reservations
  for each row execute function public.set_updated_at();