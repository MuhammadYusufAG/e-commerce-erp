import { useEffect, useState } from 'react';
import { useAuth } from '../auth/auth-context.js';

const CHANNELS = {
  whatsapp: 'WhatsApp', telepon: 'Telepon', email: 'Email', langsung: 'Langsung', lainnya: 'Lainnya',
};
const formatDate = (value) => new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const field = 'rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm';

// Riwayat kontak dengan satu orang: calon pelanggan ({ leadId }) atau pelanggan ({ userId })
export default function InteractionLog({ listPath, target, onAdded }) {
  const { authApi } = useAuth();
  const [notes, setNotes] = useState(null);
  const [channel, setChannel] = useState('whatsapp');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    authApi(listPath)
      .then((data) => {
        if (!ignore) setNotes(data.interactions);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [listPath, authApi]);

  const submit = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setError('');
    try {
      const data = await authApi('/admin/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...target, channel, note }),
      });
      setNotes([data.interaction, ...(notes ?? [])]);
      setNote('');
      onAdded?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="mt-4 border-t border-[#EDEDED] pt-4">
      <h3 className="font-medium">Riwayat kontak</h3>
      <form onSubmit={submit} className="mt-2 flex flex-wrap gap-2">
        <label>
          <span className="sr-only">Cara menghubungi</span>
          <select value={channel} onChange={(event) => setChannel(event.target.value)} className={field}>
            {Object.entries(CHANNELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="min-w-48 flex-1">
          <span className="sr-only">Catatan</span>
          <input required minLength={3} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Contoh: tanya stok hoodie ukuran L" className={`${field} w-full`} />
        </label>
        <button type="submit" disabled={isBusy} className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isBusy ? 'Menyimpan...' : 'Catat'}
        </button>
      </form>

      {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
      {notes?.length === 0 && <p className="mt-2 text-[#6B6B6B]">Belum ada catatan.</p>}
      <ul className="mt-2 space-y-2">
        {notes?.map((item) => (
          <li key={item.id} className="rounded-2xl bg-[#F3F3F3] p-3">
            <p className="break-words">{item.note}</p>
            <p className="mt-1 text-xs text-[#6B6B6B]">{CHANNELS[item.channel]} · {formatDate(item.created_at)} · {item.author?.name}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
