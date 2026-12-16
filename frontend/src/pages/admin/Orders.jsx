import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import { ORDER_STATUS, statusOf } from '../../utils/order-status.js';

// Perubahan status yang diizinkan, sama dengan aturan di fungsi update_order_status
const NEXT_ACTIONS = {
  'menunggu_pembayaran': [['dibatalkan', 'Batalkan']],
  'diproses': [['dikirim', 'Kirim'], ['dibatalkan', 'Batalkan']],
  'dikirim': [['selesai', 'Tandai selesai']],
};

const formatDate = (value) => new Date(value).toLocaleDateString('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

// Bagian aksi: Kirim butuh nomor resi, Batalkan dan Selesai minta konfirmasi
function OrderActions({ order, onChange, isBusy }) {
  const [action, setAction] = useState(null);
  const [tracking, setTracking] = useState('');
  const actions = NEXT_ACTIONS[order.status] ?? [];

  if (actions.length === 0) return null;

  if (!action) {
    return (
      <div className="flex flex-wrap gap-2">
        {actions.map(([status, label]) => (
          <button
            key={status}
            type="button"
            onClick={() => setAction(status)}
            className={status === 'dibatalkan'
              ? 'rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50'
              : 'rounded-full bg-accent px-4 py-2 text-sm font-medium text-white'}
          >
            {label}
          </button>
        ))}
      </div>
    );
  }

  const submit = (event) => {
    event.preventDefault();
    onChange(order.id, action === 'dikirim' ? { status: action, trackingNumber: tracking } : { status: action });
  };

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      {action === 'dikirim'
        ? (
          <label className="text-sm font-medium">
            Nomor resi<span aria-hidden="true" className="ml-0.5 text-red-600">*</span>
            <input
              required
              minLength={5}
              maxLength={40}
              value={tracking}
              onChange={(event) => setTracking(event.target.value)}
              placeholder="Contoh: JNE1234567890"
              className="mt-1 block w-56 rounded-xl border border-[#EDEDED] px-3 py-2 font-normal"
            />
          </label>
        )
        : (
          <p className="text-sm font-medium">
            {action === 'dibatalkan' ? 'Batalkan pesanan ini? Stok akan dikembalikan.' : 'Tandai pesanan ini selesai?'}
          </p>
        )}
      <button
        type="submit"
        disabled={isBusy}
        className={`rounded-full px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${action === 'dibatalkan' ? 'bg-red-600' : 'bg-accent'}`}
      >
        {isBusy ? 'Menyimpan...' : 'Ya, simpan'}
      </button>
      <button type="button" disabled={isBusy} onClick={() => setAction(null)} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">
        Batal
      </button>
    </form>
  );
}

function OrderRow({ order, onChange, isBusy, canEdit }) {
  const [statusLabel, statusClass] = statusOf(order.status);

  return (
    <li className="rounded-3xl bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{order.order_number}</p>
          <p className="text-xs text-[#6B6B6B]">{formatDate(order.created_at)} · {order.customer?.name}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>{statusLabel}</span>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-[#6B6B6B]">
          {order.items.length} barang · {formatRupiah(order.total)} · {order.payment?.method === 'qris' ? 'QRIS' : 'COD'}
        </summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <ul className="space-y-1">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-2">
                <span>{item.product_name} ×{item.qty}</span>
                <span>{formatRupiah(item.price * item.qty)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-2 text-[#6B6B6B]">
              <span>Ongkir</span>
              <span>{formatRupiah(order.shipping_cost)}</span>
            </li>
          </ul>
          <div className="text-[#6B6B6B]">
            <p className="font-medium text-[#171717]">{order.shipment?.recipient} · {order.shipment?.phone}</p>
            <p>{order.shipment?.address}</p>
            <p className="mt-1">{order.shipment?.method?.name} ({order.shipment?.method?.area})</p>
            {order.shipment?.tracking_number && <p className="mt-1">Resi: <span className="font-medium text-[#171717]">{order.shipment.tracking_number}</span></p>}
          </div>
        </div>
      </details>

      <div className="mt-4">
        {canEdit && <OrderActions order={order} onChange={onChange} isBusy={isBusy} />}
      </div>
    </li>
  );
}

export default function AdminOrders() {
  const { user, authApi } = useAuth();
  const canEdit = ['super_admin', 'admin_gudang'].includes(user.role);
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('diproses');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => authApi('/admin/orders')
    .then((data) => setOrders(data.orders))
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (id, body) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await authApi(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setNotice(`Status pesanan diubah menjadi ${statusOf(body.status)[0]}.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const shown = orders?.filter((order) => filter === 'semua' || order.status === filter) ?? [];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold">Pesanan</h1>
      <p className="text-sm text-[#6B6B6B]">{canEdit ? 'Kirim pesanan yang sudah dibayar, lalu tandai selesai saat diterima' : 'Lihat status pesanan pelanggan'}</p>

      {orders && (
        <div role="group" aria-label="Saring status" className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {['semua', ...Object.keys(ORDER_STATUS)].map((key) => {
            const count = key === 'semua' ? orders.length : orders.filter((order) => order.status === key).length;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className="shrink-0 rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
              >
                {key === 'semua' ? 'Semua' : statusOf(key)[0]} <span className="opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!orders && !error && (
        <div role="status" className="mt-6 h-48 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat pesanan...</span>
        </div>
      )}

      {orders && shown.length === 0 && (
        <p className="mt-10 text-center text-sm text-[#6B6B6B]">Tidak ada pesanan dengan status ini.</p>
      )}

      {shown.length > 0 && (
        <ul className="mt-4 space-y-3">
          {shown.map((order) => (
            <OrderRow key={order.id} order={order} onChange={changeStatus} isBusy={busyId === order.id} canEdit={canEdit} />
          ))}
        </ul>
      )}
    </div>
  );
}
