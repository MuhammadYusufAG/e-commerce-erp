create table public.shipping_methods (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area text not null,
  cost integer not null check (cost >= 0),
  is_active boolean not null default true
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references public.users (id),
  status text not null check (status in
    ('menunggu_pembayaran', 'menunggu_verifikasi', 'diproses', 'dikirim', 'selesai', 'dibatalkan')),
  subtotal integer not null,
  shipping_cost integer not null,
  total integer not null,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id),
  product_name text not null,
  price integer not null,
  qty integer not null check (qty > 0)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete cascade,
  method text not null check (method in ('cod', 'qris')),
  amount integer not null,
  status text not null default 'menunggu'
    check (status in ('menunggu', 'diperiksa', 'lunas', 'ditolak')),
  proof_path text,
  verified_by uuid references public.users (id),
  paid_at timestamptz
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete cascade,
  method_id uuid not null references public.shipping_methods (id),
  recipient text not null,
  phone text not null,
  address text not null,
  tracking_number text,
  status text not null default 'disiapkan'
    check (status in ('disiapkan', 'dikirim', 'diterima')),
  delivered_at timestamptz
);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id),
  order_id uuid references public.orders (id),
  type text not null check (type in ('masuk', 'keluar')),
  qty integer not null check (qty > 0),
  created_at timestamptz not null default now()
);

create index orders_user_id_idx on public.orders (user_id);
create index order_items_order_id_idx on public.order_items (order_id);

alter table public.shipping_methods enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.stock_movements enable row level security;

grant select, insert, update, delete on
  public.shipping_methods, public.orders, public.order_items,
  public.payments, public.shipments, public.stock_movements
to service_role;

-- contoh ongkir, silakan ganti
insert into public.shipping_methods (name, area, cost) values
  ('Reguler', 'Dalam kota', 10000),
  ('Reguler', 'Luar kota', 20000);
