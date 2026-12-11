create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  color text not null,
  view text not null check (view in ('depan', 'serong', 'belakang')),
  url text not null,
  created_at timestamptz not null default now(),
  unique (product_id, color, view)
);

alter table public.product_images enable row level security;
grant select, insert, update, delete on public.product_images to service_role;
