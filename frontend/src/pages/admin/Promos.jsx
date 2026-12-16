import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import RequiredMark from '../../components/RequiredMark.jsx';

const input = 'mt-1 block w-full rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm font-normal';
const EMPTY = {
  title: '', discountPercent: '', target: '', start: '', end: '',
};
const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

// Toko memakai waktu Indonesia bagian barat: promo berlaku dari awal hari mulai sampai akhir hari selesai
const toStart = (date) => `${date}T00:00:00+07:00`;
const toEnd = (date) => `${date}T23:59:59+07:00`;
const dateInput = (value) => new Date(value).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
const dateText = (value) => new Date(value).toLocaleDateString('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta',
});

const targetName = (promo) => {
  if (promo.product) return `Produk: ${promo.product.name}`;
  if (promo.category) return `Kategori: ${promo.category.name}`;
  return 'Semua produk';
};

const statusOf = (promo) => {
  const now = Date.now();
  if (!promo.is_active) return ['Dimatikan', 'bg-neutral-200 text-neutral-700'];
  if (now < new Date(promo.starts_at)) return ['Belum mulai', 'bg-accent-soft text-accent'];
  if (now >= new Date(promo.ends_at)) return ['Sudah berakhir', 'bg-neutral-200 text-neutral-700'];
  return ['Berjalan', 'bg-green-100 text-green-800'];
};

export default function Promos() {
  const { authApi } = useAuth();
  const [data, setData] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const load = useCallback(() => Promise.all([
    authApi('/admin/promos'), authApi('/admin/products'), authApi('/admin/categories'),
  ])
    .then(([promoData, productData, categoryData]) => setData({
      promos: promoData.promos,
      products: productData.products,
      categories: categoryData.categories,
    }))
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const send = async (path, options, message) => {
    setIsBusy(true);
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
      setIsBusy(false);
    }
  };

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    // target berbentuk "product:<id>", "category:<id>", atau kosong untuk semua produk
    const [kind, id] = form.target.split(':');
    const body = {
      title: form.title,
      discountPercent: Number(form.discountPercent),
      productId: kind === 'product' ? id : null,
      categoryId: kind === 'category' ? id : null,
      startsAt: toStart(form.start),
      endsAt: toEnd(form.end),
    };
    const saved = editingId
      ? await send(`/admin/promos/${editingId}`, json('PATCH', body), 'Promo diperbarui.')
      : await send('/admin/promos', json('POST', body), 'Promo ditambahkan.');
    if (saved) reset();
  };

  const edit = (promo) => {
    let target = '';
    if (promo.product_id) target = `product:${promo.product_id}`;
    if (promo.category_id) target = `category:${promo.category_id}`;
    setForm({
      title: promo.title,
      discountPercent: String(promo.discount_percent),
      target,
      start: dateInput(promo.starts_at),
      end: dateInput(promo.ends_at),
    });
    setEditingId(promo.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = (promo) => {
    if (!window.confirm(`Hapus promo "${promo.title}"?`)) return;
    send(`/admin/promos/${promo.id}`, { method: 'DELETE' }, 'Promo dihapus.');
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Promo</h1>
      <p className="text-sm text-[#6B6B6B]">Kalau beberapa promo mengenai satu produk, yang dipakai diskon terbesar</p>

      <form onSubmit={submit} className="mt-4 grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-2">
        <label className="text-sm font-medium sm:col-span-2">
          Judul promo<RequiredMark />
          <input required minLength={5} maxLength={150} value={form.title} onChange={set('title')} placeholder="Contoh: Diskon akhir tahun" className={input} />
        </label>
        <label className="text-sm font-medium">
          Diskon (%)<RequiredMark />
          <input type="number" required min={1} max={90} value={form.discountPercent} onChange={set('discountPercent')} placeholder="Contoh: 20" className={input} />
        </label>
        <label className="text-sm font-medium">
          Berlaku untuk
          <select value={form.target} onChange={set('target')} className={input}>
            <option value="">Semua produk</option>
            <optgroup label="Kategori">
              {data?.categories.map((item) => <option key={item.id} value={`category:${item.id}`}>{item.name}</option>)}
            </optgroup>
            <optgroup label="Produk">
              {data?.products.map((item) => <option key={item.id} value={`product:${item.id}`}>{item.name}</option>)}
            </optgroup>
          </select>
        </label>
        <label className="text-sm font-medium">
          Mulai<RequiredMark />
          <input type="date" required value={form.start} onChange={set('start')} className={input} />
        </label>
        <label className="text-sm font-medium">
          Selesai<RequiredMark />
          <input type="date" required min={form.start || undefined} value={form.end} onChange={set('end')} className={input} />
        </label>
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" disabled={isBusy} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
            {editingId ? 'Simpan perubahan' : 'Tambah promo'}
          </button>
          {editingId && <button type="button" onClick={reset} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">Batal</button>}
        </div>
      </form>

      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!data && !error && (
        <div role="status" className="mt-4 h-48 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat promo...</span>
        </div>
      )}
      {data?.promos.length === 0 && <p className="mt-10 text-center text-sm text-[#6B6B6B]">Belum ada promo.</p>}

      <ul className="mt-4 space-y-3">
        {data?.promos.map((promo) => {
          const [status, statusClass] = statusOf(promo);
          return (
            <li key={promo.id} className="rounded-3xl bg-white p-5 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{promo.title} <span className="text-accent">-{promo.discount_percent}%</span></p>
                  <p className="text-xs text-[#6B6B6B]">{targetName(promo)}</p>
                  <p className="text-xs text-[#6B6B6B]">{dateText(promo.starts_at)} – {dateText(promo.ends_at)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>{status}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => edit(promo)} className="rounded-full border border-[#EDEDED] px-4 py-2 font-medium hover:border-accent">Ubah</button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => send(`/admin/promos/${promo.id}`, json('PATCH', { isActive: !promo.is_active }), promo.is_active ? 'Promo dimatikan.' : 'Promo dinyalakan.')}
                  className="rounded-full border border-[#EDEDED] px-4 py-2 font-medium hover:border-accent disabled:opacity-50"
                >
                  {promo.is_active ? 'Matikan' : 'Nyalakan'}
                </button>
                <button type="button" disabled={isBusy} onClick={() => remove(promo)} className="rounded-full px-4 py-2 text-[#6B6B6B] hover:text-red-600 disabled:opacity-50">Hapus</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
