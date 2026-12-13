create or replace function public.update_order_status(
  p_order_id uuid,
  p_status text,
  p_tracking_number text default null
) returns void
language plpgsql
set search_path = public
as $$
declare
  v_status text;
begin
  select status into v_status from orders where id = p_order_id for update;
  if not found then raise exception 'Pesanan tidak ditemukan'; end if;

  if p_status = 'dikirim' and v_status = 'diproses' then
    update shipments set status = 'dikirim', tracking_number = p_tracking_number
      where order_id = p_order_id;

  elsif p_status = 'selesai' and v_status = 'dikirim' then
    update shipments set status = 'diterima', delivered_at = now()
      where order_id = p_order_id;
    -- COD dibayar saat barang diterima
    update payments set status = 'lunas', paid_at = now()
      where order_id = p_order_id and method = 'cod';

  elsif p_status = 'dibatalkan' and v_status in ('menunggu_pembayaran', 'diproses') then
    if exists (select 1 from payments where order_id = p_order_id and status = 'lunas') then
      raise exception 'Pesanan sudah dibayar, harus lewat pengembalian dana';
    end if;
    update product_variants v set stock = v.stock + i.qty
      from order_items i
      where i.order_id = p_order_id and v.id = i.variant_id;
    insert into stock_movements (variant_id, order_id, type, qty)
      select variant_id, order_id, 'masuk', qty from order_items where order_id = p_order_id;

  else
    raise exception 'Status % tidak bisa diubah menjadi %', v_status, p_status;
  end if;

  update orders set status = p_status where id = p_order_id;
end;
$$;

revoke execute on function public.update_order_status from public, anon, authenticated;
grant execute on function public.update_order_status to service_role;
