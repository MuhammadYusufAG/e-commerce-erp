create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id),
  name text not null,
  slug text not null unique,
  description text not null,
  price integer not null check (price >= 1000),
  gender text not null check (gender in ('pria', 'wanita', 'unisex')),
  show_on_rail boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  size text not null,
  color text not null,
  stock integer not null default 0 check (stock >= 0),
  min_stock integer not null default 5 check (min_stock >= 0),
  unique (product_id, size, color)
);

alter table public.products enable row level security;
alter table public.product_variants enable row level security;

grant select, insert, update, delete on public.products to service_role;
grant select, insert, update, delete on public.product_variants to service_role;
