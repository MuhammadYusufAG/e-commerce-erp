import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/auth-context.js';
import { formatRupiah } from '../utils/format.js';
import { RETURN_STATUS, RETURN_TYPE } from '../utils/return-status.js';
import RequiredMark from './RequiredMark.jsx';

const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // sama dengan batas di server
const field = 'mt-1 block w-full rounded-2xl border border-[#EDEDED] bg-white px-4 py-2 text-sm font-normal';

function ReturnForm({ orderId, items, onSent }) {
  const { authApi } = useAuth();
  const [itemId, setItemId] = useState(items[0].id);
  const [type, setType] = useState('tukar');
  const [variantId, setVariantId] = useState('');
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState('');
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  // barang yang jatahnya sudah habis hilang dari daftar, jadi pilih yang pertama lagi
  const item = items.find((entry) => entry.id === itemId) ?? items[0];

  const handlePhoto = (event) => {
    const chosen = event.target.files[0] ?? null;
    setError('');
    if (chosen && (!PHOTO_TYPES.includes(chosen.type) || chosen.size > MAX_PHOTO_SIZE)) {
      setError('Foto harus PNG, JPG, atau WebP, maksimal 2 MB');
      event.target.value = '';
      setPhoto(null);
      return;
    }
    setPhoto(chosen);
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setIsSending(true);
    setError('');
    try {
      const body = new FormData();
      body.append('orderItemId', item.id);
      body.append('type', type);
      if (type === 'tukar') body.append('exchangeVariantId', variantId);
      body.append('qty', qty);
      body.append('reason', reason);
      if (photo) body.append('image', photo);
      await authApi(`/orders/${orderId}/returns`, { method: 'POST', body });
      form.reset();
      setVariantId('');
      setQty(1);
      setReason('');
      setPhoto(null);
      await onSent();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 border-t border-[#EDEDED] pt-4">
      <label className="block text-sm font-medium">
        Barang<RequiredMark />
        <select value={item.id} onChange={(event) => { setItemId(event.target.value); setVariantId(''); setQty(1); }} className={field}>
          {items.map((entry) => (
            <option key={entry.id} value={entry.id}>{entry.productName}</option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend className="text-sm font-medium">Jenis<RequiredMark /></legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {Object.entries(RETURN_TYPE).map(([value, label]) => (
            <label key={value} className="cursor-pointer rounded-full border border-[#EDEDED] px-4 py-2 text-sm has-checked:border-accent has-checked:bg-accent-soft has-checked:text-accent">
              <input type="radio" name="jenis" value={value} checked={type === value} onChange={() => setType(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {type === 'tukar' && (
        <label className="block text-sm font-medium">
          Ganti dengan<RequiredMark />
          <select required value={variantId} onChange={(event) => setVariantId(event.target.value)} className={field}>
            <option value="">Pilih warna dan ukuran</option>
            {item.options.map((option) => (
              <option key={option.id} value={option.id}>{`${option.color}, ${option.size} (stok ${option.stock})`}</option>
            ))}
          </select>
          {item.options.length === 0 && <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">Belum ada ukuran atau warna lain yang tersedia.</span>}
        </label>
      )}

      <label className="block text-sm font-medium">
        Jumlah<RequiredMark />
        <input type="number" required min={1} max={item.remaining} value={qty} onChange={(event) => setQty(event.target.value)} className={field} />
        <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">Maksimal {item.remaining}</span>
      </label>

      <label className="block text-sm font-medium">
        Alasan<RequiredMark />
        <textarea required minLength={10} maxLength={500} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Contoh: ukuran L terlalu besar, ingin tukar ke M" className={field} />
      </label>

      <label className="block text-sm font-medium">
        Foto barang (boleh dikosongkan)
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhoto} className="mt-1 block w-full text-sm text-[#6B6B6B] file:mr-3 file:rounded-full file:border-0 file:bg-accent-soft file:px-4 file:py-2 file:text-sm file:font-medium file:text-accent" />
      </label>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={isSending} className="w-full rounded-full bg-accent py-3 text-sm font-medium text-white disabled:opacity-50">
        {isSending ? 'Mengirim...' : 'Kirim pengajuan'}
      </button>
    </form>
  );
}

// Bagian retur/tukar di halaman pesanan yang sudah selesai
export default function ReturnSection({ orderId }) {
  const { authApi } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(() => authApi(`/orders/${orderId}/returns`)
    .then(setData)
    .catch((err) => setError(err.message)), [orderId, authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSent = async () => {
    setIsOpen(false);
    setNotice('Pengajuan terkirim. Admin akan memeriksanya.');
    await load();
  };

  const available = data?.items.filter((item) => item.remaining > 0) ?? [];
  const canApply = data?.isOpen && available.length > 0;

  return (
    <section className="rounded-3xl bg-white p-5 text-sm" aria-labelledby="judul-retur">
      <h2 id="judul-retur" className="text-base font-semibold">Retur & tukar</h2>
      {!data && !error && <div role="status" aria-label="Memuat retur" className="mt-3 h-4 w-2/3 rounded-full bg-[#EDEDED] motion-safe:animate-pulse" />}
      {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
      {notice && <p role="status" className="mt-2 rounded-2xl bg-green-50 p-3 text-green-800">{notice}</p>}

      {data && (
        <p className="mt-1 text-[#6B6B6B]">
          {data.isOpen
            ? `Bisa diajukan sampai ${new Date(data.deadline).toLocaleDateString('id-ID', { dateStyle: 'long' })}. Barang belum dipakai dan belum dicuci.`
            : 'Batas pengajuan 7 hari sejak barang diterima sudah lewat.'}
        </p>
      )}

      {data?.returns.length > 0 && (
        <ul className="mt-3 space-y-2">
          {data.returns.map((entry) => {
            const [label, color] = RETURN_STATUS[entry.status];
            return (
              <li key={entry.id} className="rounded-2xl border border-[#EDEDED] p-3">
                <p className="font-medium">{entry.productName} × {entry.qty}</p>
                <p className="text-[#6B6B6B]">
                  {RETURN_TYPE[entry.type]}
                  {entry.exchange && ` ke ${entry.exchange.color}, ${entry.exchange.size}`}
                </p>
                <p className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${color}`}>{label}</p>
                {entry.refund_amount > 0 && <p className="mt-1">Dana dikembalikan: {formatRupiah(entry.refund_amount)}</p>}
                {entry.admin_note && <p className="mt-1 text-[#6B6B6B]">Catatan admin: {entry.admin_note}</p>}
              </li>
            );
          })}
        </ul>
      )}

      {canApply && !isOpen && (
        <button type="button" onClick={() => { setIsOpen(true); setNotice(''); }} className="mt-3 rounded-full border border-accent px-5 py-2 font-medium text-accent">
          Ajukan retur atau tukar
        </button>
      )}
      {canApply && isOpen && <ReturnForm orderId={orderId} items={available} onSent={handleSent} />}
    </section>
  );
}
