import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { api } from '../../api/client.js';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';

const inputClass = 'mt-1 w-full rounded-xl border border-neutral-200 bg-white px-4 py-2 font-normal placeholder:text-neutral-400';
const cardClass = 'flex cursor-pointer gap-3 rounded-2xl border border-[#EDEDED] p-4 has-checked:border-accent has-checked:bg-accent-soft';
const sectionClass = 'rounded-3xl bg-white p-5';

const PAYMENTS = [
  ['cod', 'Bayar di tempat (COD)', 'Bayar tunai ke kurir saat barang diterima.'],
  ['qris', 'QRIS', 'Scan kode QR dari aplikasi bank atau dompet digital, lalu unggah bukti bayar.'],
];

const EMPTY_ADDRESS = {
  recipient: '', phone: '', street: '', city: '', province: '', postalCode: '',
};

// Form tambah alamat; setelah tersimpan, alamat baru langsung dipilih
function AddressForm({ isFirst, onSaved, onCancel }) {
  const { authApi } = useAuth();
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      const data = await authApi('/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Alamat pertama otomatis jadi alamat utama
        body: JSON.stringify({ ...form, isDefault: isFirst }),
      });
      onSaved(data.address);
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-3 rounded-2xl border border-[#EDEDED] p-4 sm:grid-cols-2">
      <label className="text-sm font-medium">
        Nama penerima
        <input required minLength={3} maxLength={50} autoComplete="name" placeholder="Contoh: Budi Santoso" value={form.recipient} onChange={update('recipient')} className={inputClass} />
      </label>
      <label className="text-sm font-medium">
        Nomor HP
        <input required type="tel" inputMode="numeric" maxLength={15} autoComplete="tel" placeholder="Contoh: 081234567890" value={form.phone} onChange={update('phone')} className={inputClass} />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Alamat lengkap
        <input required minLength={10} maxLength={255} autoComplete="street-address" placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan" value={form.street} onChange={update('street')} className={inputClass} />
      </label>
      <label className="text-sm font-medium">
        Kota
        <input required minLength={3} maxLength={100} autoComplete="address-level2" placeholder="Contoh: Bandung" value={form.city} onChange={update('city')} className={inputClass} />
      </label>
      <label className="text-sm font-medium">
        Provinsi
        <input required minLength={3} maxLength={100} autoComplete="address-level1" placeholder="Contoh: Jawa Barat" value={form.province} onChange={update('province')} className={inputClass} />
      </label>
      <label className="text-sm font-medium">
        Kode pos
        <input required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} autoComplete="postal-code" placeholder="Contoh: 40115" value={form.postalCode} onChange={update('postalCode')} className={inputClass} />
      </label>

      {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}

      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={isSaving} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isSaving ? 'Menyimpan...' : 'Simpan alamat'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-full px-5 py-2 text-sm text-[#6B6B6B]">
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

// Kerangka abu-abu selama data checkout dimuat
function CheckoutSkeleton() {
  const block = 'rounded-full bg-[#EDEDED] motion-safe:animate-pulse';

  return (
    <div role="status">
      <span className="sr-only">Memuat checkout...</span>
      <div className={`h-9 w-40 ${block}`} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="space-y-3 rounded-3xl bg-white p-5">
              <div className={`h-4 w-1/4 ${block}`} />
              <div className="h-16 rounded-2xl bg-[#EDEDED] motion-safe:animate-pulse" />
            </div>
          ))}
        </div>
        <div className="space-y-3 rounded-3xl bg-white p-5">
          <div className={`h-4 w-full ${block}`} />
          <div className={`h-3 w-1/2 ${block}`} />
          <div className={`h-11 w-full ${block}`} />
        </div>
      </div>
    </div>
  );
}

export default function Checkout() {
  const { user, isLoading: isAuthLoading, authApi } = useAuth();
  const [data, setData] = useState(null); // { cart, addresses, shippingMethods }
  const [loadError, setLoadError] = useState('');
  const [addressChoice, setAddressChoice] = useState('');
  const [shippingChoice, setShippingChoice] = useState('');
  const [payment, setPayment] = useState('cod');
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [order, setOrder] = useState(null);

  // Keranjang, alamat, dan metode kirim diambil bersamaan
  useEffect(() => {
    if (!user) return;
    let ignore = false;
    Promise.all([authApi('/carts'), authApi('/addresses'), api('/shipping-methods')])
      .then(([cart, addressData, shippingData]) => {
        if (!ignore) {
          setData({
            cart,
            addresses: addressData.addresses,
            shippingMethods: shippingData.shippingMethods,
          });
        }
      })
      .catch((err) => {
        if (!ignore) setLoadError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [user, authApi]);

  if (isAuthLoading) return <CheckoutSkeleton />;
  if (!user) return <Navigate to="/masuk" replace />;
  if (loadError) return <p role="alert">{loadError}</p>;

  // Pesanan berhasil dibuat: keranjang sudah dikosongkan oleh server
  if (order) {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-6 text-center">
        <p className="text-xs tracking-widest text-[#6B6B6B] uppercase">Pesanan dibuat</p>
        <h1 className="mt-1 text-2xl font-semibold">{order.order_number}</h1>
        <p className="mt-2 text-3xl font-semibold text-accent">{formatRupiah(order.total)}</p>
        <p className="mt-4 text-sm text-[#6B6B6B]">
          {order.payment?.method === 'qris'
            ? 'Silakan bayar lewat QRIS, lalu unggah bukti bayar. Halaman pembayaran menyusul di langkah berikutnya.'
            : 'Pesanan akan segera diproses. Siapkan uang tunai saat kurir datang.'}
        </p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-accent px-6 py-3 text-sm font-medium text-white">
          Kembali belanja
        </Link>
      </div>
    );
  }

  if (!data) return <CheckoutSkeleton />;
  // Tidak bisa checkout dengan keranjang kosong
  if (data.cart.items.length === 0) return <Navigate to="/keranjang" replace />;

  const { cart, addresses, shippingMethods } = data;
  const address = addresses.find((item) => item.id === addressChoice)
    ?? addresses.find((item) => item.is_default) ?? addresses[0];
  const shipping = shippingMethods.find((item) => item.id === shippingChoice) ?? shippingMethods[0];
  const showAddressForm = isAddingAddress || addresses.length === 0;
  // Perkiraan untuk ditampilkan; total sebenarnya dihitung ulang oleh server saat pesanan dibuat
  const shippingCost = shipping?.cost ?? 0;

  const handleAddressSaved = (saved) => {
    setData({ ...data, addresses: [...addresses, saved] });
    setAddressChoice(saved.id);
    setIsAddingAddress(false);
  };

  const handleOrder = async () => {
    setIsOrdering(true);
    setOrderError('');
    try {
      const result = await authApi('/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addressId: address.id,
          shippingMethodId: shipping.id,
          paymentMethod: payment,
        }),
      });
      setOrder(result.order);
    } catch (err) {
      setOrderError(err.message);
      setIsOrdering(false);
    }
  };

  return (
    <>
      <Link to="/keranjang" className="text-sm text-[#6B6B6B] hover:text-accent">← Keranjang</Link>
      <h1 className="mt-2 text-3xl font-semibold">Checkout</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-4">
          {/* 1. Alamat */}
          <section className={sectionClass} aria-labelledby="judul-alamat">
            <h2 id="judul-alamat" className="font-semibold">1. Alamat pengiriman</h2>
            {addresses.length > 0 && (
              <div role="radiogroup" aria-labelledby="judul-alamat" className="mt-3 space-y-2">
                {addresses.map((item) => (
                  <label key={item.id} className={cardClass}>
                    <input
                      type="radio"
                      name="alamat"
                      checked={item.id === address?.id}
                      onChange={() => setAddressChoice(item.id)}
                      className="mt-1 accent-accent"
                    />
                    <span className="text-sm">
                      <span className="font-medium">{item.recipient}</span>
                      <span className="text-[#6B6B6B]"> · {item.phone}</span>
                      {item.is_default && <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">Utama</span>}
                      <span className="mt-1 block text-[#6B6B6B]">
                        {item.street}, {item.city}, {item.province} {item.postal_code}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
            {showAddressForm ? (
              <AddressForm
                isFirst={addresses.length === 0}
                onSaved={handleAddressSaved}
                onCancel={addresses.length > 0 ? () => setIsAddingAddress(false) : null}
              />
            ) : (
              <button type="button" onClick={() => setIsAddingAddress(true)} className="mt-3 text-sm font-medium text-accent">
                + Tambah alamat baru
              </button>
            )}
          </section>

          {/* 2. Pengiriman */}
          <section className={sectionClass} aria-labelledby="judul-kirim">
            <h2 id="judul-kirim" className="font-semibold">2. Pengiriman</h2>
            <div role="radiogroup" aria-labelledby="judul-kirim" className="mt-3 space-y-2">
              {shippingMethods.map((item) => (
                <label key={item.id} className={`${cardClass} items-center`}>
                  <input
                    type="radio"
                    name="kirim"
                    checked={item.id === shipping?.id}
                    onChange={() => setShippingChoice(item.id)}
                    className="accent-accent"
                  />
                  <span className="flex-1 text-sm">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-[#6B6B6B]"> · {item.area}</span>
                  </span>
                  <span className="text-sm font-medium">{formatRupiah(item.cost)}</span>
                </label>
              ))}
            </div>
          </section>

          {/* 3. Pembayaran */}
          <section className={sectionClass} aria-labelledby="judul-bayar">
            <h2 id="judul-bayar" className="font-semibold">3. Pembayaran</h2>
            <div role="radiogroup" aria-labelledby="judul-bayar" className="mt-3 space-y-2">
              {PAYMENTS.map(([key, label, hint]) => (
                <label key={key} className={cardClass}>
                  <input
                    type="radio"
                    name="bayar"
                    checked={payment === key}
                    onChange={() => setPayment(key)}
                    className="mt-1 accent-accent"
                  />
                  <span className="text-sm">
                    <span className="font-medium">{label}</span>
                    <span className="mt-1 block text-[#6B6B6B]">{hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* Ringkasan */}
        <aside className="rounded-3xl bg-white p-5">
          <h2 className="font-semibold">Ringkasan</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {cart.items.map(({ id, qty, variant }) => (
              <li key={id} className="flex justify-between gap-3">
                <span className="min-w-0">
                  {variant.product.name}
                  <span className="block text-xs text-[#6B6B6B]">{variant.color} · {variant.size} · {qty}×</span>
                </span>
                <span className="shrink-0">{formatRupiah(qty * variant.product.price)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-1 border-t border-[#EDEDED] pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#6B6B6B]">Subtotal</dt>
              <dd>{formatRupiah(cart.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6B6B6B]">Ongkir</dt>
              <dd>{formatRupiah(shippingCost)}</dd>
            </div>
            <div className="flex justify-between pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd>{formatRupiah(cart.subtotal + shippingCost)}</dd>
            </div>
          </dl>

          {orderError && <p role="alert" className="mt-3 text-sm text-red-600">{orderError}</p>}

          <button
            type="button"
            disabled={!address || !shipping || isOrdering}
            onClick={handleOrder}
            className="mt-4 w-full rounded-full bg-accent py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {isOrdering ? 'Memproses...' : 'Buat pesanan'}
          </button>
          {!address && <p className="mt-2 text-center text-xs text-[#6B6B6B]">Isi alamat pengiriman dulu</p>}
        </aside>
      </div>
    </>
  );
}
