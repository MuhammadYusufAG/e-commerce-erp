create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  recipient text not null,
  phone text not null,
  street text not null,
  city text not null,
  province text not null,
  postal_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index addresses_user_id_idx on public.addresses (user_id);

-- satu pengguna hanya boleh punya satu alamat utama
create unique index addresses_one_default_idx on public.addresses (user_id) where is_default;

alter table public.addresses enable row level security;

grant select, insert, update, delete on public.addresses to service_role;
