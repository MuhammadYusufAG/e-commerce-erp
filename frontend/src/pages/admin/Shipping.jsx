import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import RequiredMark from '../../components/RequiredMark.jsx';

const input = 'mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 text-sm font-normal';
const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const label = (method) => `${method.name} · ${method.area}`;

// Form tambah atau ubah tarif
function MethodForm({ method, onSaved, onCancel }) {
  const { authApi } = useAuth();
  const [form, setForm] = useState({
    name: method?.name ?? '',
    area: method?.area ?? '',
    cost: method ? String(method.cost) : '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      const body = { ...form, cost: Number(form.cost) };
      const data = method
        ? await authApi(`/admin/shipping-methods/${method.id}`, json('PATCH', body))
        : await authApi('/admin/shipping-methods', json('POST', body));
      onSaved(data.shippingMethod);
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-3">
      <label className="text-sm font-medium">
        Nama layanan<RequiredMark />
        <input required minLength={3} maxLength={50} value={form.name} onChange={set('name')} placeholder="Contoh: Reguler" className={input} />
      </label>
      <label className="text-sm font-medium">
        Wilayah<RequiredMark />
        <input required minLength={3} maxLength={100} value={form.area} onChange={set('area')} placeholder="Contoh: Dalam kota" className={input} />
      </label>
      <label className="text-sm font-medium">
        Ongkir (Rp)<RequiredMark />
        <input type="number" required min={0} max={1000000} value={form.cost} onChange={set('cost')} placeholder="Contoh: 10000" className={input} />
        {form.cost !== '' && <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">{formatRupiah(Number(form.cost))}</span>}
      </label>

      {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-3">{error}</p>}

      <div className="flex gap-2 sm:col-span-3">
        <button type="submit" disabled={isSaving} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isSaving ? 'Menyimpan...' : 'Simpan tarif'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">Batal</button>
      </div>
    </form>
  );
}

export default function Shipping() {
  const { user, authApi } = useAuth();
  const [methods, setMethods] = useState(null);
  const [editing, setEditing] = useState(null); // 'baru' atau id tarif
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => authApi('/admin/shipping-methods')
    .then((data) => setMethods(data.shippingMethods))
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const open = (id) => {
    setEditing(id);
    setDeleting(null);
    setError('');
    setNotice('');
  };

  const saved = (method) => {
    setEditing(null);
    setNotice(`Tarif ${label(method)} disimpan.`);
    load();
  };

  const run = async (method, options, message) => {
    setBusyId(method.id);
    setError('');
    setNotice('');
    try {
      await authApi(`/admin/shipping-methods/${method.id}`, options);
      setNotice(message);
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const noActive = methods && !methods.some((method) => method.is_active);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Pengiriman & ongkir</h1>
          <p className="text-sm text-[#6B6B6B]">Tarif yang aktif muncul sebagai pilihan saat checkout.</p>
        </div>
        {editing !== 'baru' && (
          <button type="button" onClick={() => open('baru')} className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white">
            + Tambah tarif
          </button>
        )}
      </div>

      {editing === 'baru' && <div className="mt-4"><MethodForm onSaved={saved} onCancel={() => setEditing(null)} /></div>}
      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {noActive && <p role="alert" className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm text-amber-800">Tidak ada tarif yang aktif, jadi pelanggan tidak bisa checkout.</p>}

      {!methods && !error && (
        <div role="status" className="mt-6 h-48 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat tarif...</span>
        </div>
      )}
      {methods?.length === 0 && <p className="mt-10 text-center text-sm text-[#6B6B6B]">Belum ada tarif pengiriman.</p>}

      <ul className="mt-4 space-y-3">
        {(methods ?? []).map((method) => (
          <li key={method.id}>
            {editing === method.id
              ? <MethodForm method={method} onSaved={saved} onCancel={() => setEditing(null)} />
              : (
                <div className={`rounded-3xl bg-white p-5 ${method.is_active ? '' : 'opacity-70'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{method.name}</p>
                      <p className="text-sm text-[#6B6B6B]">{method.area}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-accent">{method.cost === 0 ? 'Gratis' : formatRupiah(method.cost)}</p>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${method.is_active ? 'bg-green-100 text-green-800' : 'bg-neutral-200 text-neutral-600'}`}>
                        {method.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                  </div>

                  {deleting === method.id
                    ? (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium">Hapus tarif {label(method)}?</p>
                        <button type="button" disabled={busyId === method.id} onClick={() => run(method, { method: 'DELETE' }, `Tarif ${label(method)} dihapus.`)} className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                          Ya, hapus
                        </button>
                        <button type="button" onClick={() => setDeleting(null)} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">Batal</button>
                      </div>
                    )
                    : (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button type="button" onClick={() => open(method.id)} className="rounded-full border border-[#EDEDED] px-4 py-2 text-sm font-medium hover:border-accent">Ubah</button>
                        <button
                          type="button"
                          disabled={busyId === method.id}
                          onClick={() => run(method, json('PATCH', { isActive: !method.is_active }), `Tarif ${label(method)} ${method.is_active ? 'dinonaktifkan' : 'diaktifkan'}.`)}
                          className="rounded-full border border-[#EDEDED] px-4 py-2 text-sm font-medium hover:border-accent disabled:opacity-50"
                        >
                          {method.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        {user.role === 'super_admin' && (
                          <button type="button" onClick={() => { setDeleting(method.id); setError(''); setNotice(''); }} className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50">Hapus</button>
                        )}
                      </div>
                    )}
                </div>
              )}
          </li>
        ))}
      </ul>
    </div>
  );
}
