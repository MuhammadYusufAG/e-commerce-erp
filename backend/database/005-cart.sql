create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  qty integer not null check (qty between 1 and 100),
  created_at timestamptz not null default now(),
  unique (user_id, variant_id)
);

alter table public.cart_items enable row level security;

grant select, insert, update, delete on public.cart_items to service_role;
