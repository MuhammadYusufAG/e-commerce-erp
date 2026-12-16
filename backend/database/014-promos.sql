-- promo: diskon persen untuk satu produk, satu kategori, atau semua produk
create table public.promos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 5 and 150),
  discount_percent smallint not null check (discount_percent between 1 and 90),
  product_id uuid references public.products(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (num_nonnulls(product_id, category_id) <= 1),
  check (ends_at > starts_at)
);

alter table public.promos enable row level security;
grant select, insert, update, delete on public.promos to service_role;

-- Aturan diskon hanya ditulis di sini, dipakai oleh daftar produk, keranjang, dan create_order.
-- Kalau beberapa promo berlaku sekaligus, yang dipakai diskon terbesar (tidak dijumlahkan).
create or replace function public.discount_percent(p public.products) returns integer
language sql stable
set search_path = public
as $$
  select coalesce(max(promos.discount_percent), 0)::integer from promos
  where promos.is_active and now() >= promos.starts_at and now() < promos.ends_at
    and (promos.product_id = p.id or promos.category_id = p.category_id
      or (promos.product_id is null and promos.category_id is null));
$$;

create or replace function public.final_price(p public.products) returns integer
language sql stable
set search_path = public
as $$
  select (p.price::bigint * (100 - public.discount_percent(p)) / 100)::integer;
$$;

revoke execute on function public.discount_percent(public.products) from public, anon, authenticated;
revoke execute on function public.final_price(public.products) from public, anon, authenticated;
grant execute on function public.discount_percent(public.products) to service_role;
grant execute on function public.final_price(public.products) to service_role;

-- create_order sama dengan 008, bedanya harga barang memakai harga setelah diskon
create or replace function public.create_order(
  p_user_id uuid,
  p_order_number text,
  p_address_id uuid,
  p_shipping_method_id uuid,
  p_payment_method text
) returns uuid
language plpgsql
set search_path = public
as $$
declare
  v_address addresses%rowtype;
  v_shipping_cost integer;
  v_order_id uuid;
  v_subtotal integer := 0;
  v_item record;
begin
  select * into v_address from addresses
    where id = p_address_id and user_id = p_user_id;
  if not found then raise exception 'Alamat tidak ditemukan'; end if;

  select cost into v_shipping_cost from shipping_methods
    where id = p_shipping_method_id and is_active;
  if not found then raise exception 'Metode pengiriman tidak ditemukan'; end if;

  insert into orders (order_number, user_id, status, subtotal, shipping_cost, total)
  values (
    p_order_number, p_user_id,
    case when p_payment_method = 'cod' then 'diproses' else 'menunggu_pembayaran' end,
    0, v_shipping_cost, 0
  )
  returning id into v_order_id;

  for v_item in
    select c.variant_id, c.qty, v.stock, v.size, v.color, p.name, public.final_price(p) as price, p.is_active
    from cart_items c
    join product_variants v on v.id = c.variant_id
    join products p on p.id = v.product_id
    where c.user_id = p_user_id
    order by c.variant_id
    for update of c, v
  loop
    if not v_item.is_active then
      raise exception '% sudah tidak dijual', v_item.name;
    end if;
    if v_item.qty > v_item.stock then
      raise exception 'Stok % tidak cukup, tersisa %', v_item.name, v_item.stock;
    end if;

    insert into order_items (order_id, variant_id, product_name, price, qty)
    values (v_order_id, v_item.variant_id,
      format('%s (%s, %s)', v_item.name, v_item.size, v_item.color),
      v_item.price, v_item.qty);

    update product_variants set stock = stock - v_item.qty where id = v_item.variant_id;

    insert into stock_movements (variant_id, order_id, type, qty)
    values (v_item.variant_id, v_order_id, 'keluar', v_item.qty);

    v_subtotal := v_subtotal + v_item.price * v_item.qty;
  end loop;

  if v_subtotal = 0 then raise exception 'Keranjang masih kosong'; end if;

  update orders set subtotal = v_subtotal, total = v_subtotal + v_shipping_cost
    where id = v_order_id;

  insert into payments (order_id, method, amount)
  values (v_order_id, p_payment_method, v_subtotal + v_shipping_cost);

  insert into shipments (order_id, method_id, recipient, phone, address)
  values (v_order_id, p_shipping_method_id, v_address.recipient, v_address.phone,
    concat_ws(', ', v_address.street, v_address.city, v_address.province, v_address.postal_code));

  delete from cart_items where user_id = p_user_id;

  return v_order_id;
end;
$$;

-- hanya backend yang boleh memanggil fungsi ini
revoke execute on function public.create_order from public, anon, authenticated;
grant execute on function public.create_order to service_role;

notify pgrst, 'reload schema';
