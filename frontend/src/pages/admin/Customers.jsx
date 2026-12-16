import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import InteractionLog from '../../components/InteractionLog.jsx';
import { formatRupiah } from '../../utils/format.js';
import { statusOf } from '../../utils/order-status.js';
import { whatsappUrl } from '../../utils/store-info.js';

const formatDate = (value) => new Date(value).toLocaleDateString('id-ID', { dateStyle: 'medium' });

// Riwayat pesanan seorang pelanggan, baru diambil saat kartunya dibuka
function CustomerOrders({ customerId }) {
  const { authApi } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    authApi(`/admin/customers/${customerId}/orders`)
      .then((data) => {
        if (!ignore) setOrders(data.orders);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [customerId, authApi]);

  if (error) return <p role="alert" className="mt-3 text-red-600">{error}</p>;
  if (!orders) return <div role="status" aria-label="Memuat pesanan" className="mt-3 h-4 w-2/3 rounded-full bg-[#EDEDED] motion-safe:animate-pulse" />;
  if (orders.length === 0) return <p className="mt-3 text-[#6B6B6B]">Belum pernah memesan.</p>;

  return (
    <ul className="mt-3 space-y-2">
      {orders.map((order) => {
        const [label, color] = statusOf(order.status);
        return (
          <li key={order.id} className="rounded-2xl border border-[#EDEDED] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">{order.order_number}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${color}`}>{label}</span>
            </div>
            <p className="mt-1 text-[#6B6B6B]">
              {formatDate(order.created_at)} · {formatRupiah(order.total)} · {order.payment?.method === 'qris' ? 'QRIS' : 'COD'}
              {order.shipment?.tracking_number && ` · Resi ${order.shipment.tracking_number}`}
            </p>
            <p className="text-[#6B6B6B]">{order.items.map((item) => `${item.product_name} ×${item.qty}`).join(', ')}</p>
          </li>
        );
      })}
    </ul>
  );
}

function CustomerCard({ customer }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li className="rounded-3xl bg-white p-5 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">
            {customer.name}
            {!customer.is_active && <span className="ml-2 rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-600">Nonaktif</span>}
          </p>
          <p className="break-words text-[#6B6B6B]">{customer.email}{customer.phone && ` · ${customer.phone}`}</p>
          <p className="text-xs text-[#6B6B6B]">Daftar {formatDate(customer.created_at)} · {customer.orderCount} pesanan</p>
        </div>
        <div className="flex gap-2">
          {customer.phone && (
            <a href={whatsappUrl(customer.phone, `Halo ${customer.name}, kami dari Toko Fashion.`)} target="_blank" rel="noreferrer" className="rounded-full border border-[#EDEDED] px-4 py-2 font-medium hover:border-accent">
              WhatsApp
            </a>
          )}
          <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className="rounded-full bg-accent px-4 py-2 font-medium text-white">
            {isOpen ? 'Tutup' : 'Lihat detail'}
          </button>
        </div>
      </div>
      {isOpen && (
        <>
          <CustomerOrders customerId={customer.id} />
          <InteractionLog listPath={`/admin/customers/${customer.id}/interactions`} target={{ userId: customer.id }} />
        </>
      )}
    </li>
  );
}

export default function Customers() {
  const { authApi } = useAuth();
  const [customers, setCustomers] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    authApi('/admin/customers')
      .then((data) => {
        if (!ignore) setCustomers(data.customers);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [authApi]);

  const keyword = search.trim().toLowerCase();
  const shown = customers?.filter((customer) => [customer.name, customer.email, customer.phone ?? '']
    .some((value) => value.toLowerCase().includes(keyword))) ?? [];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold">Pelanggan</h1>
      <p className="text-sm text-[#6B6B6B]">Cari pelanggan untuk melihat status pesanannya</p>

      <label className="mt-4 block text-sm font-medium">
        <span className="sr-only">Cari pelanggan</span>
        <input type="search" maxLength={100} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, email, atau nomor telepon" className="block w-full rounded-full border border-[#EDEDED] bg-white px-5 py-3 font-normal" />
      </label>

      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!customers && !error && (
        <div role="status" className="mt-6 h-64 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat pelanggan...</span>
        </div>
      )}
      {customers && shown.length === 0 && (
        <p className="mt-10 text-center text-sm text-[#6B6B6B]">
          {keyword ? 'Tidak ada pelanggan yang cocok.' : 'Belum ada pelanggan.'}
        </p>
      )}
      <ul className="mt-4 space-y-3">
        {shown.map((customer) => <CustomerCard key={customer.id} customer={customer} />)}
      </ul>
    </div>
  );
}
