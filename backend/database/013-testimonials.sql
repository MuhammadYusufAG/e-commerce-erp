-- testimoni pembeli: satu ulasan per akun, tampil di beranda setelah disetujui CS
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  content text not null check (char_length(content) between 10 and 500),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;
grant select, insert, update, delete on public.testimonials to service_role;
