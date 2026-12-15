import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';

// Kartu satu bukti bayar dengan tombol Lunas / Tolak.
// Setiap tombol minta konfirmasi dulu, karena keputusan ini tidak bisa dibatalkan.
function PaymentCard({ payment, onDecide, isBusy }) {
  const [confirming, setConfirming] = useState(null); // 'lunas' | 'ditolak' | null

  return (
    <li className="grid gap-4 rounded-3xl bg-white p-5 sm:grid-cols-[180px_1fr]">
      {payment.proofUrl
        ? (
          <a href={payment.proofUrl} target="_blank" rel="noreferrer" className="block">
            <img
              src={payment.proofUrl}
              alt={`Bukti bayar ${payment.order.order_number}`}
              className="aspect-[3/4] w-full rounded-2xl bg-[#F3F3F3] object-contain"
            />
            <span className="mt-1 block text-center text-xs text-accent">Buka ukuran penuh</span>
          </a>
        )
        : <div className="flex aspect-[3/4] items-center justify-center rounded-2xl bg-[#F3F3F3] text-xs text-neutral-500">Foto tidak bisa dimuat</div>}

      <div className="flex flex-col">
        <p className="font-semibold">{payment.order.order_number}</p>
        <p className="text-sm text-[#6B6B6B]">{payment.order.user?.name} · {payment.order.user?.email}</p>
        <p className="mt-3 text-sm">Harus dibayar</p>
        <p className="text-2xl font-semibold text-accent">{formatRupiah(payment.amount)}</p>
        <p className="mt-1 text-xs text-[#6B6B6B]">Cocokkan nominal dan nama penerima di foto dengan mutasi DANA sebelum menyetujui.</p>

        <div className="mt-auto pt-4">
          {confirming
            ? (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium">
                  {confirming === 'lunas' ? 'Tandai pembayaran ini lunas?' : 'Tolak bukti bayar ini?'}
                </p>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onDecide(payment.id, confirming)}
                  className={`rounded-full px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${confirming === 'lunas' ? 'bg-accent' : 'bg-red-600'}`}
                >
                  {isBusy ? 'Menyimpan...' : 'Ya'}
                </button>
                <button type="button" disabled={isBusy} onClick={() => setConfirming(null)} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">
                  Batal
                </button>
              </div>
            )
            : (
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirming('lunas')} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white">
                  Lunas
                </button>
                <button type="button" onClick={() => setConfirming('ditolak')} className="rounded-full border border-red-200 px-5 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
                  Tolak
                </button>
              </div>
            )}
        </div>
      </div>
    </li>
  );
}

export default function Payments() {
  const { authApi } = useAuth();
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => authApi('/payments')
    .then((data) => setPayments(data.payments))
    .catch((err) => setError(err.message)), [authApi]);

  const reload = () => {
    setError('');
    setNotice('');
    load();
  };

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (id, status) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await authApi(`/payments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setNotice(status === 'lunas'
        ? 'Pembayaran lunas. Pesanan pindah ke Diproses.'
        : 'Bukti ditolak. Pelanggan bisa mengunggah bukti baru.');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Verifikasi pembayaran</h1>
          <p className="text-sm text-[#6B6B6B]">Bukti bayar QRIS yang menunggu diperiksa</p>
        </div>
        {/* tautan foto hanya berlaku 5 menit, jadi bisa dimuat ulang */}
        <button type="button" onClick={reload}className="rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm">
          Muat ulang
        </button>
      </div>

      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!payments && !error && (
        <div role="status" className="mt-6 h-64 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat pembayaran...</span>
        </div>
      )}

      {payments?.length === 0 && (
        <p className="mt-10 text-center text-sm text-[#6B6B6B]">Tidak ada bukti bayar yang perlu diperiksa.</p>
      )}

      {payments?.length > 0 && (
        <ul className="mt-6 space-y-4">
          {payments.map((payment) => (
            <PaymentCard key={payment.id} payment={payment} onDecide={decide} isBusy={busyId === payment.id} />
          ))}
        </ul>
      )}
    </div>
  );
}
