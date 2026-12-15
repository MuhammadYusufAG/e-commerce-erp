import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import { statusOf } from '../../utils/order-status.js';

// Tab penyaring: label dan status yang termasuk di dalamnya
const FILTERS = [
  ['semua', 'Semua', null],
  ['bayar', 'Belum bayar', ['menunggu_pembayaran', 'menunggu_verifikasi']],
  ['proses', 'Diproses', ['diproses']],
  ['kirim', 'Dikirim', ['dikirim']],
  ['selesai', 'Selesai', ['selesai', 'dibatalkan']],
];

const formatDate = (value) => new Date(value).toLocaleDateString('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

// Ringkasan barang, contoh "Kaos polos ×2 dan 1 barang lainnya"
const itemSummary = (items) => {
  const [first, ...rest] = items;
  if (!first) return '';
  const text = `${first.product_name} ×${first.qty}`;
  return rest.length > 0 ? `${text} dan ${rest.length} barang lainnya` : text;
};

// Kerangka abu-abu selama riwayat dimuat
function OrdersSkeleton() {
  const block = 'rounded-full bg-[#EDEDED] motion-safe:animate-pulse';

  return (
    <div role="status" className="mx-auto max-w-3xl">
      <span className="sr-only">Memuat pesanan...</span>
      <div className={`h-9 w-48 ${block}`} />
      <div className="mt-6 space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="space-y-2 rounded-3xl bg-white p-5">
            <div className={`h-4 w-1/3 ${block}`} />
            <div className={`h-3 w-1/2 ${block}`} />
            <div className={`h-3 w-1/4 ${block}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Orders() {
  const { user, isLoading: isAuthLoading, authApi } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('semua');

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    authApi('/orders')
      .then((data) => {
        if (!ignore) setOrders(data.orders);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [user, authApi]);

  if (isAuthLoading) return <OrdersSkeleton />;
  if (!user) return <Navigate to="/masuk" replace />;
  if (error) return <p role="alert">{error}</p>;
  if (!orders) return <OrdersSkeleton />;

  if (orders.length === 0) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-semibold">Belum ada pesanan</h1>
        <p className="mt-2 text-sm text-[#6B6B6B]">Pesanan yang kamu buat akan muncul di sini.</p>
        <Link to="/katalog" className="mt-4 inline-block rounded-full bg-accent px-6 py-3 text-sm font-medium text-white">
          Mulai belanja
        </Link>
      </div>
    );
  }

  const statuses = FILTERS.find(([key]) => key === filter)[2];
  const shown = statuses ? orders.filter((order) => statuses.includes(order.status)) : orders;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-semibold">Pesanan saya</h1>

      <div role="group" aria-label="Saring pesanan" className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {FILTERS.map(([key, label, keys]) => {
          const count = keys ? orders.filter((order) => keys.includes(order.status)).length : orders.length;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className="shrink-0 rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
            >
              {label} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0
        ? <p className="mt-8 text-center text-sm text-[#6B6B6B]">Tidak ada pesanan di bagian ini.</p>
        : (
          <ul className="mt-4 space-y-3">
            {shown.map((order) => {
              const [statusLabel, statusClass] = statusOf(order.status);
              const needsPayment = order.payment?.method === 'qris' && order.status === 'menunggu_pembayaran';
              return (
                <li key={order.id}>
                  <Link
                    to={`/pesanan/${order.id}`}
                    className="block rounded-3xl border border-transparent bg-white p-5 transition-colors hover:border-accent"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{order.order_number}</p>
                        <p className="text-xs text-[#6B6B6B]">{formatDate(order.created_at)}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>{statusLabel}</span>
                    </div>
                    <p className="mt-3 text-sm text-[#6B6B6B]">{itemSummary(order.items)}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="text-sm">
                        Total <span className="font-semibold">{formatRupiah(order.total)}</span>
                        <span className="text-[#6B6B6B]"> · {order.payment?.method === 'qris' ? 'QRIS' : 'COD'}</span>
                      </p>
                      <span className={`text-sm font-medium ${needsPayment ? 'text-accent' : 'text-[#6B6B6B]'}`}>
                        {needsPayment ? 'Bayar sekarang →' : 'Lihat detail →'}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
    </div>
  );
}
