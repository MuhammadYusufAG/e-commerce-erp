import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import { readProof } from '../../utils/read-proof.js';
import useProofScan, { proofKey } from '../../components/use-proof-scan.js';

// selalu ada teks, tidak hanya warna
const MARKS = {
  'cocok': ['Cocok', 'bg-green-100 text-green-800'],
  'teliti': ['Perlu diteliti', 'bg-amber-100 text-amber-900'],
  'tidak-terbaca': ['Tidak terbaca', 'bg-neutral-200 text-neutral-700'],
  'membaca': ['Sedang dibaca...', 'bg-neutral-100 text-neutral-500'],
};

// Gabungan hasil baca foto dan pemeriksaan bukti yang dipakai ulang
const checkPayment = (payment, texts, { merchant, usedRefs, pending }) => {
  const text = texts[proofKey(payment)];
  const reused = (payment.sameProof ?? []).map((orderNumber) => `Foto yang sama dipakai di ${orderNumber}`);
  let result = { status: 'membaca', problems: [], transactionRef: null };

  if (text === null) result = { status: 'tidak-terbaca', problems: ['Pemeriksaan otomatis gagal'], transactionRef: null };
  if (typeof text === 'string') result = readProof(text, { total: payment.amount, merchant });

  if (result.transactionRef) {
    const paid = usedRefs.find((entry) => entry.ref === result.transactionRef);
    if (paid) reused.push(`No. Transaksi sudah dipakai di ${paid.orderNumber}`);
    // bukti dengan nomor yang sama yang sama-sama masih antre
    pending
      .filter((other) => other.id !== payment.id
        && readProof(texts[proofKey(other)] ?? '', { total: other.amount, merchant }).transactionRef === result.transactionRef)
      .forEach((other) => reused.push(`No. Transaksi sama dengan ${other.order.order_number}`));
  }

  if (reused.length === 0) return result;
  return { ...result, status: 'teliti', problems: [...result.problems, ...reused] };
};

// Kartu satu bukti bayar dengan tombol Lunas / Tolak.
// Setiap tombol minta konfirmasi dulu, karena keputusan ini tidak bisa dibatalkan.
function PaymentCard({ payment, check, onDecide, isBusy }) {
  const [confirming, setConfirming] = useState(null); // 'lunas' | 'ditolak' | null
  const [reason, setReason] = useState('');
  const [mark, markColor] = MARKS[check.status];

  const submit = (event) => {
    event.preventDefault();
    if (confirming === 'ditolak') {
      onDecide(payment.id, { status: 'ditolak', reason });
      return;
    }
    const { transactionRef } = check;
    onDecide(payment.id, { status: 'lunas', ...(transactionRef && { transactionRef }) });
  };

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
        <div className="mt-3">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${markColor}`}>{mark}</span>
          {check.problems.length > 0 && (
            <ul className="mt-1 list-disc pl-5 text-xs text-[#6B6B6B]">
              {check.problems.map((problem) => <li key={problem}>{problem}</li>)}
            </ul>
          )}
        </div>
        <p className="mt-3 text-sm">Harus dibayar</p>
        <p className="text-2xl font-semibold text-accent">{formatRupiah(payment.amount)}</p>
        <p className="mt-1 text-xs text-[#6B6B6B]">Cocokkan nominal dan nama penerima di foto dengan mutasi DANA sebelum menyetujui.</p>

        <div className="mt-auto pt-4">
          {confirming
            ? (
              <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
                <p className="w-full text-sm font-medium">
                  {confirming === 'lunas' ? 'Tandai pembayaran ini lunas?' : 'Tolak bukti bayar ini?'}
                </p>
                {confirming === 'ditolak' && (
                  <label className="w-full text-sm">
                    Alasan penolakan, dibaca pembeli
                    <input required minLength={3} maxLength={200} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Contoh: nominal kurang" className="mt-1 block w-full rounded-full border border-[#EDEDED] px-4 py-2" />
                  </label>
                )}
                <button
                  type="submit"
                  disabled={isBusy}
                  className={`rounded-full px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${confirming === 'lunas' ? 'bg-accent' : 'bg-red-600'}`}
                >
                  {isBusy ? 'Menyimpan...' : 'Ya'}
                </button>
                <button type="button" disabled={isBusy} onClick={() => setConfirming(null)} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">
                  Batal
                </button>
              </form>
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
  const [extra, setExtra] = useState({ usedRefs: [], merchant: null });
  const [filter, setFilter] = useState('');
  const texts = useProofScan(payments);

  const load = useCallback(() => authApi('/payments')
    .then((data) => {
      setExtra({ usedRefs: data.usedRefs, merchant: data.merchant });
      setPayments(data.payments);
    })
    .catch((err) => setError(err.message)), [authApi]);

  const reload = () => {
    setError('');
    setNotice('');
    load();
  };

  useEffect(() => {
    load();
  }, [load]);

  const checked = (payments ?? []).map((payment) => ({
    payment,
    check: checkPayment(payment, texts, { ...extra, pending: payments }),
  }));
  const shown = checked.filter(({ check }) => !filter || check.status === filter);
  const count = (status) => checked.filter(({ check }) => check.status === status).length;

  const decide = async (id, body) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await authApi(`/payments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setNotice(body.status === 'lunas'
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
        <>
          <p className="mt-4 text-xs text-[#6B6B6B]">Tanda di bawah hanya petunjuk dari pembacaan foto. Foto yang diedit tetap bisa terbaca cocok, jadi periksa mutasi DANA sebelum menekan Lunas.</p>
          <div role="group" aria-label="Saring hasil pemeriksaan" className="mt-3 flex flex-wrap gap-2">
            {[['', 'Semua', checked.length], ...['cocok', 'teliti', 'tidak-terbaca'].map((key) => [key, MARKS[key][0], count(key)])].map(([value, label, total]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className="rounded-full bg-white px-4 py-2 text-sm aria-pressed:bg-accent aria-pressed:text-white">
                {label} ({total})
              </button>
            ))}
          </div>
          {count('membaca') > 0 && <p role="status" className="mt-2 text-xs text-[#6B6B6B]">Membaca {count('membaca')} foto lagi...</p>}
          {shown.length === 0 && <p className="mt-10 text-center text-sm text-[#6B6B6B]">Tidak ada yang cocok dengan saringan ini.</p>}
          <ul className="mt-4 space-y-4">
            {shown.map(({ payment, check }) => (
              <PaymentCard key={payment.id} payment={payment} check={check} onDecide={decide} isBusy={busyId === payment.id} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
