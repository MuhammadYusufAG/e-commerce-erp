-- pengaturan toko yang bisa diubah super admin (alamat, peta, jam buka, telepon)
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
grant select, insert, update on public.site_settings to service_role;
