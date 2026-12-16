import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import Price from '../../components/Price.jsx';

// Foto depan sesuai warna varian, kalau tidak ada pakai foto pertama
const photoOf = (variant) => variant.product.images.find(
  (image) => image.color?.toLowerCase() === variant.color.toLowerCase() && image.view === 'depan',
) ?? variant.product.images[0];

// Kerangka abu-abu berkedip selama data dimuat, bentuknya meniru isi keranjang
function CartSkeleton() {
  const block = 'rounded-full bg-[#EDEDED] motion-safe:animate-pulse';

  return (
    <div role="status">
      <span className="sr-only">Memuat keranjang...</span>
      <div className={`h-9 w-40 ${block}`} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <ul className="space-y-3">
          {[1, 2, 3].map((n) => (
            <li key={n} className="flex gap-4 rounded-3xl bg-white p-3">
              <div className="size-24 shrink-0 rounded-2xl bg-[#EDEDED] motion-safe:animate-pulse" />
              <div className="flex-1 space-y-2 py-1">
                <div className={`h-4 w-1/2 ${block}`} />
                <div className={`h-3 w-1/4 ${block}`} />
                <div className={`h-3 w-1/3 ${block}`} />
              </div>
            </li>
          ))}
        </ul>

        <div className="space-y-3 rounded-3xl bg-white p-5">
          <div className={`h-4 w-full ${block}`} />
          <div className={`h-3 w-1/2 ${block}`} />
          <div className={`h-11 w-full ${block}`} />
        </div>
      </div>
    </div>
  );
}

export default function Cart() {
  const { user, isLoading: isAuthLoading, authApi } = useAuth();
  const [cart, setCart] = useState(null); // { items, subtotal } dari server
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null); // id barang yang sedang diproses
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    authApi('/carts')
      .then((data) => {
        if (!ignore) setCart(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [user, authApi]);

  // Kirim perubahan ke server, lalu ambil ulang keranjang supaya subtotal tetap dari server
  const changeItem = async (id, options) => {
    setBusyId(id);
    setActionError('');
    try {
      await authApi(`/carts/${id}`, options);
      setCart(await authApi('/carts'));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const updateQty = (id, qty) => changeItem(id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ qty }),
  });

  const removeItem = (id) => changeItem(id, { method: 'DELETE' });

  if (isAuthLoading) return <CartSkeleton />;
  // Keranjang hanya untuk yang sudah login
  if (!user) return <Navigate to="/masuk" replace />;
  if (error) return <p role="alert">{error}</p>;
  if (!cart) return <CartSkeleton />;

  if (cart.items.length === 0) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-semibold">Keranjang masih kosong</h1>
        <Link to="/katalog" className="mt-4 inline-block rounded-full bg-accent px-6 py-3 text-sm font-medium text-white">
          Mulai belanja
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Keranjang</h1>
      {actionError && <p role="alert" className="mt-3 text-sm text-red-600">{actionError}</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        {/* Daftar barang */}
        <ul className="space-y-3">
          {cart.items.map(({ id, qty, variant }) => {
            const photo = photoOf(variant);
            return (
              <li key={id} className="flex gap-4 rounded-3xl bg-white p-3">
                <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-accent-soft">
                  {photo
                    ? <img src={photo.url} alt="" className="h-full w-full object-contain" />
                    : <span className="text-xs text-[#6B6B6B]">Tanpa foto</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/produk/${variant.product.slug}`} className="font-medium hover:text-accent">
                    {variant.product.name}
                  </Link>
                  <p className="text-sm text-[#6B6B6B]">{variant.color} · {variant.size}</p>
                  <div className="mt-1 text-sm">
                    <Price price={variant.product.price} finalPrice={variant.product.final_price} className="text-[#6B6B6B]" />
                  </div>

                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex items-center rounded-full border border-[#EDEDED]">
                      <button
                        type="button"
                        aria-label="Kurangi jumlah"
                        disabled={busyId === id || qty <= 1}
                        onClick={() => updateQty(id, qty - 1)}
                        className="size-8 disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm">{qty}</span>
                      <button
                        type="button"
                        aria-label="Tambah jumlah"
                        disabled={busyId === id || qty >= variant.stock}
                        onClick={() => updateQty(id, qty + 1)}
                        className="size-8 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() => removeItem(id)}
                      className="text-sm text-[#6B6B6B] hover:text-red-600 disabled:opacity-40"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <p className="font-semibold">{formatRupiah(qty * variant.product.final_price)}</p>
              </li>
            );
          })}
        </ul>

        {/* Ringkasan */}
        <aside className="rounded-3xl bg-white p-5">
          <div className="flex justify-between text-sm">
            <span className="text-[#6B6B6B]">Subtotal</span>
            <span className="font-semibold">{formatRupiah(cart.subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-[#6B6B6B]">Ongkir dihitung saat checkout</p>
          <Link to="/checkout" className="mt-4 block w-full rounded-full bg-accent py-3 text-center text-sm font-medium text-white">
            Checkout
          </Link>
        </aside>
      </div>
    </>
  );
}
