import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { api } from '../../api/client.js';
import RequiredMark from '../../components/RequiredMark.jsx';
import {
  DEFAULT_STORE, mapEmbedUrl, setSavedStore,
} from '../../utils/store-info.js';

const input = 'mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 text-sm font-normal';

const FIELDS = [
  ['address', 'Alamat toko', { minLength: 10, maxLength: 255 }, 'Contoh: Jl. Melati No. 5, Bandung 40111'],
  ['mapQuery', 'Titik di peta', { minLength: 3, maxLength: 255 }, 'Contoh: nama tempat atau alamat yang bisa dicari di Google Maps'],
  ['hours', 'Jam buka', { minLength: 3, maxLength: 100 }, 'Contoh: Senin–Sabtu, 09.00–17.00'],
  ['phone', 'Telepon / WhatsApp', { type: 'tel', minLength: 10, maxLength: 20 }, 'Contoh: 0812-3456-7890'],
];

export default function Settings() {
  const { user, authApi } = useAuth();
  const [form, setForm] = useState(null);
  const [preview, setPreview] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let ignore = false;
    api('/settings')
      .then((data) => {
        if (ignore) return;
        const store = data.store ?? DEFAULT_STORE;
        setForm(store);
        setPreview(store.mapQuery);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (user.role !== 'super_admin') return <p role="alert">Halaman ini hanya untuk super admin.</p>;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSaving(true);
    try {
      const data = await authApi('/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setSavedStore(data.store);
      setForm(data.store);
      setPreview(data.store.mapQuery);
      setNotice('Tersimpan. Beranda dan halaman Kontak sudah memakai data baru.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Pengaturan Toko</h1>
      <p className="text-sm text-[#6B6B6B]">Data ini tampil di beranda dan halaman Kontak.</p>

      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {!form && !error && <div role="status" className="mt-4 h-96 rounded-3xl bg-white motion-safe:animate-pulse"><span className="sr-only">Memuat pengaturan...</span></div>}

      {form && (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-3xl bg-white p-5">
          {FIELDS.map(([key, label, props, placeholder]) => (
            <label key={key} className="block text-sm font-medium">
              {label}<RequiredMark />
              <input
                required
                {...props}
                value={form[key]}
                onChange={(event) => {
                  setNotice('');
                  setForm({ ...form, [key]: event.target.value });
                }}
                placeholder={placeholder}
                className={input}
              />
            </label>
          ))}

          <div>
            <button type="button" onClick={() => setPreview(form.mapQuery)} className="text-sm font-medium text-accent">Lihat titik ini di peta</button>
            {preview && <iframe title="Pratinjau peta" src={mapEmbedUrl(preview)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-2 h-64 w-full rounded-2xl border-0" />}
          </div>

          <button type="submit" disabled={isSaving} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
            {isSaving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </form>
      )}
    </div>
  );
}
