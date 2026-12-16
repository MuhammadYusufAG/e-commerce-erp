-- CRM: calon pelanggan dan riwayat kontak (dengan calon maupun pelanggan yang sudah punya akun)
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 50),
  email text,
  phone text,
  source text not null check (source in ('instagram', 'whatsapp', 'toko', 'website', 'lainnya')),
  status text not null default 'baru'
    check (status in ('baru', 'dihubungi', 'tertarik', 'jadi_pelanggan', 'tidak_tertarik')),
  created_at timestamptz not null default now(),
  check (email is not null or phone is not null)
);

create table public.interactions (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  channel text not null check (channel in ('whatsapp', 'telepon', 'email', 'langsung', 'lainnya')),
  note text not null check (char_length(note) between 3 and 500),
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  check (num_nonnulls(lead_id, user_id) = 1)
);

create index interactions_lead_id_idx on public.interactions (lead_id);
create index interactions_user_id_idx on public.interactions (user_id);

alter table public.leads enable row level security;
alter table public.interactions enable row level security;
grant select, insert, update, delete on public.leads, public.interactions to service_role;

notify pgrst, 'reload schema';
