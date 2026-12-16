import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import RequiredMark from '../../components/RequiredMark.jsx';

const input = 'block w-full rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm font-normal';
const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

// Satu kategori: ganti nama atau nonaktifkan. Tidak ada hapus, karena produk masih menunjuk ke sini.
function CategoryRow({ category, onSave, isBusy }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(category.name);

  const submit = async (event) => {
    event.preventDefault();
    const saved = await onSave(category.id, { name }, `Nama kategori diubah menjadi ${name.trim()}.`);
    if (saved) setIsEditing(false);
  };

  return (
    <li className="rounded-3xl bg-white p-5 text-sm">
      {isEditing
        ? (
          <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
            <label className="min-w-48 flex-1">
              <span className="sr-only">Nama baru untuk {category.name}</span>
              <input required minLength={3} maxLength={50} value={name} onChange={(event) => setName(event.target.value)} className={input} />
            </label>
            <button type="submit" disabled={isBusy} className="rounded-full bg-accent px-4 py-2 font-medium text-white disabled:opacity-50">
              {isBusy ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button type="button" onClick={() => { setIsEditing(false); setName(category.name); }} className="rounded-full px-4 py-2 hover:bg-[#F3F3F3]">
              Batal
            </button>
          </form>
        )
        : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">
                {category.name}
                {!category.is_active && <span className="ml-2 rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-600">Nonaktif</span>}
              </p>
              <p className="text-xs text-[#6B6B6B]">{category.productCount} produk</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setIsEditing(true)} className="rounded-full border border-[#EDEDED] px-4 py-2 font-medium hover:border-accent">
                Ganti nama
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onSave(category.id, { isActive: !category.is_active }, `${category.name} ${category.is_active ? 'dinonaktifkan' : 'diaktifkan'}.`)}
                className="rounded-full border border-[#EDEDED] px-4 py-2 font-medium hover:border-accent disabled:opacity-50"
              >
                {category.is_active ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
            </div>
          </div>
        )}
    </li>
  );
}

export default function Categories() {
  const { authApi } = useAuth();
  const [categories, setCategories] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => authApi('/admin/categories')
    .then((data) => setCategories(data.categories))
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (id, path, options, message) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await authApi(path, options);
      setNotice(message);
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const add = async (event) => {
    event.preventDefault();
    const added = await save('baru', '/categories', json('POST', { name }), `Kategori ${name.trim()} ditambahkan.`);
    if (added) setName('');
  };

  const update = (id, body, message) => save(id, `/categories/${id}`, json('PATCH', body), message);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Kategori</h1>
      <p className="text-sm text-[#6B6B6B]">Kategori nonaktif tidak muncul di saringan katalog dan pilihan produk baru</p>

      <form onSubmit={add} className="mt-4 rounded-3xl bg-white p-5">
        <label htmlFor="kategori-baru" className="text-sm font-medium">Kategori baru<RequiredMark /></label>
        <div className="mt-1 flex flex-wrap gap-2">
          <input id="kategori-baru" required minLength={3} maxLength={50} value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Celana" className={`${input} min-w-48 flex-1`} />
          <button type="submit" disabled={busyId === 'baru'} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
            {busyId === 'baru' ? 'Menambahkan...' : 'Tambah'}
          </button>
        </div>
      </form>

      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!categories && !error && (
        <div role="status" className="mt-4 h-48 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat kategori...</span>
        </div>
      )}
      {categories?.length === 0 && <p className="mt-10 text-center text-sm text-[#6B6B6B]">Belum ada kategori.</p>}
      <ul className="mt-4 space-y-3">
        {categories?.map((category) => (
          <CategoryRow key={category.id} category={category} onSave={update} isBusy={busyId === category.id} />
        ))}
      </ul>
    </div>
  );
}
