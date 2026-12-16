-- catatan halaman toko yang dibuka, tanpa data pribadi: hanya id acak per browser
create table public.page_views (
  id bigint generated always as identity primary key,
  visitor_id uuid not null,
  path text not null check (char_length(path) <= 200),
  created_at timestamptz not null default now()
);

create index page_views_created_at_idx on public.page_views (created_at);

alter table public.page_views enable row level security;
grant select, insert, delete on public.page_views to service_role;

-- ringkasan dihitung di database supaya tidak perlu mengambil semua baris; tanggal memakai WIB
create or replace function public.visitor_stats(p_days integer default 30)
returns jsonb
language sql stable
set search_path = public
as $$
  with bounds as (
    select (now() at time zone 'Asia/Jakarta')::date - (p_days - 1) as first_day
  ),
  views as (
    select (created_at at time zone 'Asia/Jakarta')::date as day, visitor_id, path
    from page_views, bounds
    where created_at >= (first_day - p_days)::timestamp at time zone 'Asia/Jakarta'
  ),
  current_views as (
    select views.* from views, bounds where day >= first_day
  ),
  daily as (
    select d::date as day, count(v.visitor_id) as views, count(distinct v.visitor_id) as visitors
    from bounds
    cross join generate_series(first_day, first_day + (p_days - 1), interval '1 day') as d
    left join current_views v on v.day = d::date
    group by d
  ),
  pages as (
    select path, count(*) as views from current_views group by path order by count(*) desc, path limit 5
  )
  select jsonb_build_object(
    'visitors', (select count(distinct visitor_id) from current_views),
    'previousVisitors', (select count(distinct views.visitor_id) from views, bounds where day < first_day),
    'views', (select count(*) from current_views),
    'daily', (select jsonb_agg(jsonb_build_object('date', day, 'views', views, 'visitors', visitors) order by day) from daily),
    'pages', coalesce((select jsonb_agg(jsonb_build_object('path', path, 'views', views) order by views desc, path) from pages), '[]'::jsonb)
  );
$$;

revoke execute on function public.visitor_stats(integer) from public, anon, authenticated;
grant execute on function public.visitor_stats(integer) to service_role;

notify pgrst, 'reload schema';
