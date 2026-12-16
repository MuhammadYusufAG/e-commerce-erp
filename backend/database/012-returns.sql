create table public.returns (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references public.order_items (id) on delete cascade,
  type text not null check (type in ('retur', 'tukar')),
  exchange_variant_id uuid references public.product_variants (id),
  qty integer not null check (qty > 0),
  reason text not null,
  photo_path text,
  status text not null default 'diajukan'
    check (status in ('diajukan', 'disetujui', 'ditolak', 'selesai')),
  admin_note text,
  refund_amount integer check (refund_amount >= 0),
  created_at timestamptz not null default now()
);

create index returns_order_item_id_idx on public.returns (order_item_id);

alter table public.returns enable row level security;
grant select, insert, update, delete on public.returns to service_role;

alter table public.finance_entries
  add column return_id uuid unique references public.returns (id) on delete set null;

-- foto barang, hanya bisa dilihat lewat tautan sementara
insert into storage.buckets (id, name, public)
values ('return-photos', 'return-photos', false)
on conflict (id) do nothing;

-- pengajuan retur atau tukar oleh pelanggan
create or replace function public.create_return(
  p_user_id uuid,
  p_order_item_id uuid,
  p_type text,
  p_exchange_variant_id uuid,
  p_qty integer,
  p_reason text,
  p_photo_path text
) returns uuid
language plpgsql set search_path = public as $$
declare
  v_item order_items%rowtype;
  v_status text;
  v_delivered timestamptz;
  v_used integer;
  v_id uuid;
begin
  -- baris item dikunci supaya dua pengajuan bersamaan tidak melebihi jumlah beli
  select i.* into v_item from order_items i
    join orders o on o.id = i.order_id
    where i.id = p_order_item_id and o.user_id = p_user_id
    for update of i;
  if not found then raise exception 'Barang tidak ditemukan'; end if;

  select o.status, s.delivered_at into v_status, v_delivered
    from orders o left join shipments s on s.order_id = o.id
    where o.id = v_item.order_id;
  if v_status <> 'selesai' or v_delivered is null then
    raise exception 'Retur hanya bisa diajukan untuk pesanan yang sudah selesai';
  end if;
  if v_delivered < now() - interval '7 days' then
    raise exception 'Batas pengajuan 7 hari sudah lewat';
  end if;

  select coalesce(sum(qty), 0) into v_used from returns
    where order_item_id = p_order_item_id and status <> 'ditolak';
  if p_qty < 1 or p_qty > v_item.qty - v_used then
    raise exception 'Jumlah melebihi barang yang masih bisa diajukan';
  end if;

  if p_type = 'tukar' then
    if p_exchange_variant_id is null or p_exchange_variant_id = v_item.variant_id then
      raise exception 'Pilih ukuran atau warna pengganti';
    end if;
    perform 1 from product_variants n
      join product_variants l on l.product_id = n.product_id
      where n.id = p_exchange_variant_id and l.id = v_item.variant_id and n.stock >= p_qty;
    if not found then raise exception 'Pengganti tidak tersedia atau stok tidak cukup'; end if;
  end if;

  insert into returns (order_item_id, type, exchange_variant_id, qty, reason, photo_path)
  values (p_order_item_id, p_type,
    case when p_type = 'tukar' then p_exchange_variant_id end,
    p_qty, p_reason, p_photo_path)
  returning id into v_id;
  return v_id;
end;
$$;

-- keputusan admin; stok dan keuangan berubah saat status menjadi selesai
create or replace function public.update_return_status(
  p_return_id uuid,
  p_status text,
  p_restock boolean,
  p_note text,
  p_user_id uuid
) returns void
language plpgsql set search_path = public as $$
declare
  v_return returns%rowtype;
  v_item order_items%rowtype;
  v_number text;
  v_refund integer := 0;
begin
  select * into v_return from returns where id = p_return_id for update;
  if not found then raise exception 'Pengajuan tidak ditemukan'; end if;

  if not (
    (v_return.status = 'diajukan' and p_status in ('disetujui', 'ditolak'))
    or (v_return.status = 'disetujui' and p_status in ('selesai', 'ditolak'))
  ) then
    raise exception 'Status % tidak bisa diubah menjadi %', v_return.status, p_status;
  end if;

  if p_status = 'selesai' then
    select * into v_item from order_items where id = v_return.order_item_id;
    select order_number into v_number from orders where id = v_item.order_id;

    if v_return.type = 'tukar' then
      update product_variants set stock = stock - v_return.qty
        where id = v_return.exchange_variant_id and stock >= v_return.qty;
      if not found then raise exception 'Stok barang pengganti tidak cukup'; end if;
      insert into stock_movements (variant_id, order_id, type, qty, note, created_by)
      values (v_return.exchange_variant_id, v_item.order_id, 'keluar', v_return.qty,
        'Tukar ' || v_number, p_user_id);
    else
      v_refund := v_item.price * v_return.qty;
      insert into finance_entries (type, category, amount, note, return_id)
      values ('pengeluaran', 'refund', v_refund, 'Retur ' || v_number, p_return_id);
    end if;

    -- barang lama kembali ke stok hanya kalau masih layak dijual
    if p_restock then
      update product_variants set stock = stock + v_return.qty where id = v_item.variant_id;
      insert into stock_movements (variant_id, order_id, type, qty, note, created_by)
      values (v_item.variant_id, v_item.order_id, 'masuk', v_return.qty,
        'Retur ' || v_number, p_user_id);
    end if;
  end if;

  update returns set
    status = p_status,
    admin_note = coalesce(p_note, admin_note),
    refund_amount = case when p_status = 'selesai' then v_refund end
  where id = p_return_id;
end;
$$;

revoke execute on function public.create_return from public, anon, authenticated;
grant execute on function public.create_return to service_role;
revoke execute on function public.update_return_status from public, anon, authenticated;
grant execute on function public.update_return_status to service_role;
