-- Jalankan sekali di Supabase: SQL Editor

create table public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  phone text,
  role text not null default 'pelanggan'
    check (role in ('pelanggan', 'super_admin', 'admin_gudang', 'admin_keuangan', 'cs')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.authentications (
  token_hash text primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index authentications_user_id_idx on public.authentications (user_id);

-- RLS aktif tanpa policy: hanya backend (secret key) yang boleh mengakses
alter table public.users enable row level security;
alter table public.authentications enable row level security;

grant select, insert, update, delete on public.users to service_role;
grant select, insert, delete on public.authentications to service_role;
