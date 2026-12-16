import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import { RETURN_STATUS, RETURN_TYPE } from '../../utils/return-status.js';

const TABS = [
  ['diajukan', 'Perlu diperiksa'],
  ['disetujui', 'Menunggu barang'],
  ['selesai', 'Selesai'],
  ['ditolak', 'Ditolak'],
];

// Satu pengajuan. Setiap keputusan dikonfirmasi dulu, karena stok dan keuangan ikut berubah.
function ReturnCard({ entry, onDecide, isBusy, role }) {
  const [action, setAction] = useState(null); // 'disetujui' | 'ditolak' | 'selesai' | null
  const [note, setNote] = useState('');
  const [restock, setRestock] = useState(true);
  const { order } = entry.item;
  const [label, color] = RETURN_STATUS[entry.status];
  const refund = entry.item.price * entry.qty;
  // sama dengan aturan di server: barang diurus gudang, uang keluar diurus keuangan
  const isGoodsAdmin = role === 'super_admin' || role === 'admin_gudang';
  const completer = entry.type === 'retur' ? 'admin_keuangan' : 'admin_gudang';
  const canAdvance = entry.status === 'diajukan'
    ? isGoodsAdmin
    : entry.status === 'disetujui' && (role === 'super_admin' || role === completer);
  const canReject = isGoodsAdmin && (entry.status === 'diajukan' || entry.status === 'disetujui');

  const submit = (event) => {
    event.preventDefault();
    onDecide(entry.id, {
      status: action,
      restock: action === 'selesai' && restock,
      note: note.trim() || undefined,
    });
  };

  return (
    <li className="rounded-3xl bg-white p-5 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{order.order_number} · {RETURN_TYPE[entry.type]}</p>
          <p className="text-[#6B6B6B]">{order.customer?.name} · {order.shipment?.phone} · {order.customer?.email}</p>
        </div>
        <p className={`rounded-full px-3 py-1 text-xs font-medium ${color}`}>{label}</p>
      </div>

      <p className="mt-3 font-medium">
        {entry.item.product_name} × {entry.qty}
      </p>
      {entry.exchange && <p>Diganti dengan {entry.exchange.color}, {entry.exchange.size} (stok sekarang {entry.exchange.stock})</p>}
      {entry.type === 'retur' && <p>Dana yang dikembalikan: <span className="font-semibold text-accent">{formatRupiah(refund)}</span> (tanpa ongkir)</p>}
      <p className="mt-2 text-[#6B6B6B]">Alasan: {entry.reason}</p>
      {entry.admin_note && <p className="mt-1 text-[#6B6B6B]">Catatan admin: {entry.admin_note}</p>}
      {entry.photoUrl && (
        <a href={entry.photoUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block">
          <img src={entry.photoUrl} alt={`Foto barang ${order.order_number}`} className="max-h-48 rounded-2xl bg-[#F3F3F3] object-contain" />
        </a>
      )}

      {entry.status === 'disetujui' && !canAdvance && (
        <p className="mt-3 text-[#6B6B6B]">Menunggu {completer === 'admin_keuangan' ? 'admin keuangan mengembalikan dana' : 'admin gudang menyelesaikan penukaran'}.</p>
      )}

      {!action && (canAdvance || canReject) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {canAdvance && (
            <button type="button" onClick={() => setAction(entry.status === 'diajukan' ? 'disetujui' : 'selesai')} className="rounded-full bg-accent px-5 py-2 font-medium text-white">
              {entry.status === 'diajukan' ? 'Setujui' : 'Barang sudah diterima'}
            </button>
          )}
          {canReject && (
            <button type="button" onClick={() => setAction('ditolak')} className="rounded-full border border-red-200 px-5 py-2 font-medium text-red-700 hover:bg-red-50">
              Tolak
            </button>
          )}
        </div>
      )}

      {action && (
        <form onSubmit={submit} className="mt-4 space-y-3 border-t border-[#EDEDED] pt-4">
          <p className="font-medium">
            {action === 'disetujui' && 'Setujui? Pelanggan akan diminta mengirim barangnya.'}
            {action === 'ditolak' && 'Tolak pengajuan ini?'}
            {action === 'selesai' && (entry.type === 'retur'
              ? `Selesaikan? Transfer ${formatRupiah(refund)} ke pelanggan dulu, lalu tekan Ya. Pengeluaran tercatat di Keuangan.`
              : 'Selesaikan? Stok barang pengganti akan berkurang. Kirim barang penggantinya ke pelanggan.')}
          </p>
          {action === 'selesai' && (
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={restock} onChange={(event) => setRestock(event.target.checked)} className="size-4 accent-[#1B2CC1]" />
              Barang lama masih layak dijual, kembalikan ke stok
            </label>
          )}
          {action !== 'selesai' && (
            <label className="block font-medium">
              {action === 'ditolak' ? 'Alasan penolakan' : 'Catatan untuk pelanggan (boleh dikosongkan)'}
              <input
                required={action === 'ditolak'}
                minLength={3}
                maxLength={500}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={action === 'ditolak' ? 'Contoh: barang sudah dicuci' : 'Contoh: kirim ke alamat toko'}
                className="mt-1 block w-full rounded-2xl border border-[#EDEDED] px-4 py-2 font-normal"
              />
            </label>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={isBusy} className={`rounded-full px-5 py-2 font-medium text-white disabled:opacity-50 ${action === 'ditolak' ? 'bg-red-600' : 'bg-accent'}`}>
              {isBusy ? 'Menyimpan...' : 'Ya'}
            </button>
            <button type="button" disabled={isBusy} onClick={() => setAction(null)} className="rounded-full px-4 py-2 hover:bg-[#F3F3F3]">
              Batal
            </button>
          </div>
        </form>
      )}
    </li>
  );
}

export default function Returns() {
  const { user, authApi } = useAuth();
  const [returns, setReturns] = useState(null);
  const [tab, setTab] = useState('diajukan');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => authApi('/admin/returns')
    .then((data) => setReturns(data.returns))
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (id, body) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await authApi(`/admin/returns/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setNotice(`Pengajuan ${body.status}.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const shown = returns?.filter((entry) => entry.status === tab) ?? [];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold">Retur & tukar</h1>
      <p className="text-sm text-[#6B6B6B]">Pengajuan pengembalian dana dan penukaran barang dari pelanggan</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)} className="rounded-full bg-white px-4 py-2 text-sm aria-pressed:bg-accent aria-pressed:text-white">
            {label}{returns && ` (${returns.filter((entry) => entry.status === value).length})`}
          </button>
        ))}
      </div>

      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!returns && !error && (
        <div role="status" className="mt-6 h-64 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat pengajuan...</span>
        </div>
      )}
      {returns && shown.length === 0 && (
        <p className="mt-10 text-center text-sm text-[#6B6B6B]">Tidak ada pengajuan di sini.</p>
      )}
      <ul className="mt-6 space-y-4">
        {shown.map((entry) => (
          // key memuat status supaya form konfirmasi tertutup setelah status berubah
          <ReturnCard key={`${entry.id}-${entry.status}`} entry={entry} onDecide={decide} isBusy={busyId === entry.id} role={user.role} />
        ))}
      </ul>
    </div>
  );
}
