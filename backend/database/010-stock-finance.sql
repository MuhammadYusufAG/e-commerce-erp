create table public.finance_entries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('pemasukan', 'pengeluaran')),
  category text not null,
  amount integer not null check (amount > 0),
  payment_id uuid unique references public.payments (id) on delete cascade,
  stock_movement_id uuid references public.stock_movements (id) on delete set null,
  note text,
  entry_date date not null default (now() at time zone 'Asia/Jakarta')::date,
  created_at timestamptz not null default now()
);

alter table public.stock_movements
  add column unit_cost integer check (unit_cost >= 0),
  add column note text,
  add column created_by uuid references public.users (id) on delete set null;

alter table public.finance_entries enable row level security;
grant select, insert, update, delete on public.finance_entries to service_role;

-- setiap pembayaran menjadi lunas, pemasukan dicatat otomatis
create or replace function public.record_income() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.status = 'lunas' and old.status is distinct from 'lunas' then
    insert into finance_entries (type, category, amount, payment_id)
    values ('pemasukan', 'penjualan', new.amount, new.id);
  end if;
  return new;
end;
$$;

create trigger payments_record_income
after update on public.payments
for each row execute function public.record_income();

-- catat juga pembayaran yang sudah lunas sebelumnya
insert into public.finance_entries (type, category, amount, payment_id, entry_date)
select 'pemasukan', 'penjualan', amount, id, (paid_at at time zone 'Asia/Jakarta')::date
from public.payments where status = 'lunas';

create or replace function public.adjust_stock(
  p_variant_id uuid,
  p_type text,
  p_qty integer,
  p_unit_cost integer,
  p_note text,
  p_user_id uuid
) returns void
language plpgsql set search_path = public as $$
declare
  v_movement_id uuid;
begin
  update product_variants
    set stock = stock + case when p_type = 'masuk' then p_qty else -p_qty end
    where id = p_variant_id
      and (p_type = 'masuk' or stock >= p_qty);
  if not found then
    raise exception 'Varian tidak ditemukan atau stok tidak cukup';
  end if;

  insert into stock_movements (variant_id, type, qty, unit_cost, note, created_by)
  values (p_variant_id, p_type, p_qty, p_unit_cost, p_note, p_user_id)
  returning id into v_movement_id;

  -- stok masuk yang ada harga belinya menjadi pengeluaran
  if p_type = 'masuk' and coalesce(p_unit_cost, 0) > 0 then
    insert into finance_entries (type, category, amount, stock_movement_id)
    values ('pengeluaran', 'pembelian stok', p_unit_cost * p_qty, v_movement_id);
  end if;
end;
$$;

revoke execute on function public.adjust_stock from public, anon, authenticated;
grant execute on function public.adjust_stock to service_role;
