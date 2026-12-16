import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '../../auth/auth-context.js';
import { api } from '../../api/client.js';
import { formatRupiah } from '../../utils/format.js';
import RequiredMark from '../../components/RequiredMark.jsx';

const card = 'rounded-3xl bg-white p-5';
const input = 'mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal';
const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const VIEWS = [
  ['depan', 'Depan', true],
  ['serong', 'Serong', false],
  ['belakang', 'Belakang', false],
];
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // sama dengan batas di server

// SKU dibuat otomatis: 4 huruf id produk + warna + ukuran, contoh 3F9A-MERAHMUDA-M
const makeSku = (productId, color, size) => [
  productId.slice(0, 4),
  color.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12),
  size,
].join('-').toUpperCase();

// Hapus produk dengan konfirmasi: ketik nama produk dulu supaya tidak terhapus tanpa sengaja
function DeleteProduct({ product, onDeleted }) {
  const { authApi } = useAuth();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  const remove = async () => {
    setIsBusy(true);
    setError('');
    try {
      await authApi(`/products/${product.id}`, { method: 'DELETE' });
      onDeleted();
    } catch (err) {
      setError(err.message);
      setIsBusy(false);
    }
  };

  return (
    <section className="rounded-3xl border border-red-200 bg-white p-5">
      <h2 className="font-semibold text-red-700">Hapus produk</h2>
      <p className="text-sm text-[#6B6B6B]">
        Produk, semua warna, ukuran, dan fotonya dihapus permanen dan tidak bisa dikembalikan.
        Produk yang sudah pernah dipesan tidak bisa dihapus, cukup disembunyikan.
      </p>
      {!open
        ? (
          <button type="button" onClick={() => setOpen(true)} className="mt-3 rounded-full border border-red-200 px-5 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
            Hapus produk ini
          </button>
        )
        : (
          <div className="mt-3 space-y-2">
            <label className="block text-sm font-medium">
              Ketik <span className="font-semibold">{product.name}</span> untuk memastikan
              <input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder={product.name} className={input} />
            </label>
            {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                disabled={isBusy || typed.trim() !== product.name}
                onClick={remove}
                className="rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-40"
              >
                {isBusy ? 'Menghapus...' : 'Ya, hapus permanen'}
              </button>
              <button type="button" disabled={isBusy} onClick={() => { setOpen(false); setTyped(''); setError(''); }} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">
                Batal
              </button>
            </div>
          </div>
        )}
    </section>
  );
}

// Nomor langkah dengan tanda selesai
function Step({ number, title, done, children, note }) {
  return (
    <section className={card}>
      <div className="flex items-start gap-3">
        <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${done ? 'bg-green-100 text-green-800' : 'bg-accent-soft text-accent'}`}>
          {done ? '✓' : number}
        </span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          {note && <p className="text-sm text-[#6B6B6B]">{note}</p>}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

// Langkah 1: info produk
function InfoForm({ product, categories, onSaved, onCategoryAdded }) {
  const { authApi } = useAuth();
  const [form, setForm] = useState({
    name: product?.name ?? '',
    categoryId: product?.category?.id ?? '',
    price: product?.price ? String(product.price) : '',
    gender: product?.gender ?? 'unisex',
    description: product?.description ?? '',
  });
  const [newCategory, setNewCategory] = useState(null); // null = tidak sedang menambah
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const set = (field) => (event) => {
    setSaved(false);
    setForm({ ...form, [field]: event.target.value });
  };

  const addCategory = async () => {
    setError('');
    try {
      const data = await authApi('/categories', json('POST', { name: newCategory }));
      onCategoryAdded(data.category);
      setForm({ ...form, categoryId: data.category.id });
      setNewCategory(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      const body = { ...form, price: Number(form.price) };
      // produk baru disimpan tersembunyi dulu sampai warna dan fotonya lengkap
      const data = product
        ? await authApi(`/products/${product.id}`, json('PATCH', body))
        : await authApi('/products', json('POST', { ...body, isActive: false }));
      setSaved(true);
      onSaved(data.product);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-medium sm:col-span-2">
        Nama produk<RequiredMark />
        <input required minLength={3} maxLength={120} value={form.name} onChange={set('name')} placeholder="Contoh: Kaos Polos Premium" className={input} />
      </label>

      <div className="text-sm font-medium">
        <label htmlFor="category">Kategori<RequiredMark /></label>
        {newCategory === null
          ? (
            <div className="mt-1 flex gap-2">
              <select id="category" required value={form.categoryId} onChange={set('categoryId')} className={`${input} mt-0`}>
                <option value="">Pilih kategori</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              <button type="button" onClick={() => setNewCategory('')} className="shrink-0 rounded-xl border border-[#EDEDED] px-3 text-sm font-normal hover:border-accent">
                + Baru
              </button>
            </div>
          )
          : (
            <div className="mt-1 flex gap-2">
              <input
                autoFocus
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
                placeholder="Nama kategori baru"
                className={`${input} mt-0`}
              />
              <button type="button" disabled={newCategory.trim().length < 3} onClick={addCategory} className="shrink-0 rounded-xl bg-accent px-3 text-sm text-white disabled:opacity-40">
                Simpan
              </button>
              <button type="button" onClick={() => setNewCategory(null)} className="shrink-0 rounded-xl px-2 text-sm font-normal">Batal</button>
            </div>
          )}
      </div>

      <label className="text-sm font-medium">
        Harga jual (Rp)<RequiredMark />
        <input type="number" required min={1000} max={100000000} value={form.price} onChange={set('price')} placeholder="Contoh: 89000" className={input} />
        {Number(form.price) >= 1000 && <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">Tampil di toko: {formatRupiah(Number(form.price))}</span>}
      </label>

      <fieldset className="text-sm font-medium sm:col-span-2">
        <legend>Untuk<RequiredMark /></legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {[['unisex', 'Pria & wanita'], ['pria', 'Pria'], ['wanita', 'Wanita']].map(([value, label]) => (
            <label key={value} className="cursor-pointer rounded-full border border-[#EDEDED] px-4 py-2 font-normal has-checked:border-accent has-checked:bg-accent has-checked:text-white">
              <input type="radio" name="gender" value={value} checked={form.gender === value} onChange={set('gender')} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="text-sm font-medium sm:col-span-2">
        Deskripsi<RequiredMark />
        <textarea
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          value={form.description}
          onChange={set('description')}
          placeholder="Contoh: Kaos katun combed 30s, adem dan nyaman dipakai harian."
          className={input}
        />
      </label>

      {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</p>}

      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={isSaving} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isSaving ? 'Menyimpan...' : product ? 'Simpan perubahan' : 'Simpan & lanjut'}
        </button>
        {saved && <span role="status" className="text-sm text-green-700">Tersimpan ✓</span>}
      </div>
    </form>
  );
}

// Langkah 2: tambah warna beserta ukuran dan stok awalnya
function VariantForm({ product, onAdded }) {
  const { authApi } = useAuth();
  const [color, setColor] = useState('');
  const [stocks, setStocks] = useState({ S: '', M: '', L: '', XL: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const chosen = Object.entries(stocks).filter(([, value]) => value !== '');
  const existingColors = new Set(product.variants.map((variant) => variant.color.toLowerCase()));

  const toggleSize = (size) => {
    const next = { ...stocks };
    if (size in next) delete next[size];
    else next[size] = '';
    setStocks(next);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    const name = color.trim();
    try {
      // satu varian per ukuran; stok awal dicatat lewat riwayat stok supaya tercatat sebagai barang masuk
      for (const [size, value] of chosen) {
        const { variant } = await authApi(`/products/${product.id}/variants`, json('POST', {
          sku: makeSku(product.id, name, size), size, color: name, stock: 0,
        }));
        if (Number(value) > 0) {
          await authApi('/admin/stock/movements', json('POST', {
            variantId: variant.id, type: 'masuk', qty: Number(value), note: 'Stok awal produk baru',
          }));
        }
      }
      setColor('');
      setStocks({ S: '', M: '', L: '', XL: '' });
      onAdded();
    } catch (err) {
      setError(err.message);
      onAdded();
    } finally {
      setIsSaving(false);
    }
  };

  const duplicate = existingColors.has(color.trim().toLowerCase());

  return (
    <form onSubmit={submit} className="rounded-2xl border border-dashed border-accent/40 p-4">
      <p className="text-sm font-medium">Tambah warna</p>
      <label className="mt-3 block text-sm font-medium">
        Nama warna<RequiredMark />
        <input required minLength={3} maxLength={30} value={color} onChange={(event) => setColor(event.target.value)} placeholder="Contoh: Hitam, Biru dongker" className={input} />
        {duplicate && <span className="mt-1 block text-xs font-normal text-red-700">Warna ini sudah ada. Tambah stoknya lewat halaman Stok.</span>}
      </label>

      <p className="mt-3 text-sm font-medium">Ukuran yang tersedia<RequiredMark /></p>
      <div className="mt-1 flex flex-wrap gap-2">
        {SIZES.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={size in stocks}
            onClick={() => toggleSize(size)}
            className="min-w-11 rounded-full border border-[#EDEDED] px-3 py-1.5 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
          >
            {size}
          </button>
        ))}
      </div>

      {Object.keys(stocks).length > 0 && (
        <>
          <p className="mt-3 text-sm font-medium">Stok awal tiap ukuran<RequiredMark /></p>
          <div className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {SIZES.filter((size) => size in stocks).map((size) => (
              <label key={size} className="text-center text-xs text-[#6B6B6B]">
                {size}
                <input
                  type="number"
                  required
                  min={0}
                  max={100000}
                  value={stocks[size]}
                  onChange={(event) => setStocks({ ...stocks, [size]: event.target.value })}
                  placeholder="0"
                  className="mt-1 block w-full rounded-xl border border-[#EDEDED] px-2 py-2 text-center text-sm text-[#171717]"
                />
              </label>
            ))}
          </div>
        </>
      )}

      {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={isSaving || duplicate || Object.keys(stocks).length === 0}
        className="mt-4 rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-40"
      >
        {isSaving ? 'Menyimpan...' : `Simpan warna${color.trim() ? ` ${color.trim()}` : ''}`}
      </button>
    </form>
  );
}

// Satu kotak foto: tampil foto yang ada (bisa dihapus) atau pilih file lalu unggah
function PhotoSlot({ product, color, view, label, required, image, onChanged }) {
  const { authApi } = useAuth();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setError('Foto harus PNG, JPG, atau WebP');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError('Ukuran foto maksimal 2 MB');
      return;
    }
    setError('');
    setIsBusy(true);
    try {
      const body = new FormData();
      body.append('image', file);
      body.append('color', color);
      body.append('view', view);
      await authApi(`/products/${product.id}/images`, { method: 'POST', body });
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const remove = async () => {
    setIsBusy(true);
    setError('');
    try {
      await authApi(`/products/${product.id}/images/${image.id}`, { method: 'DELETE' });
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-[#6B6B6B]">{label}{required && <RequiredMark />}</p>
      {image
        ? (
          <div className="relative overflow-hidden rounded-2xl bg-[#F2F1EC]">
            <img src={image.url} alt={`${product.name} ${color} tampak ${label.toLowerCase()}`} className="aspect-[4/5] w-full object-contain p-2" />
            <button
              type="button"
              disabled={isBusy}
              onClick={remove}
              className="absolute top-2 right-2 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-red-700 shadow disabled:opacity-50"
            >
              {isBusy ? '...' : 'Hapus'}
            </button>
          </div>
        )
        : (
          <label className={`flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed text-center text-xs transition-colors hover:border-accent hover:bg-accent-soft/40 ${required ? 'border-accent/40' : 'border-[#E0E0E0]'} ${isBusy ? 'opacity-50' : ''}`}>
            <span className="text-2xl text-accent">{isBusy ? '…' : '+'}</span>
            <span className="px-2 text-[#6B6B6B]">{isBusy ? 'Mengunggah...' : 'Pilih foto'}</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" disabled={isBusy} onChange={upload} className="sr-only" />
          </label>
        )}
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export default function ProductEditor() {
  const { id } = useParams();
  const isNew = id === 'baru';
  const { authApi } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isToggling, setIsToggling] = useState(false);

  // ambil ulang produk dari server supaya varian dan foto selalu terbaru
  const reload = useCallback(async (productId) => {
    const data = await authApi('/admin/products');
    const found = data.products.find((item) => item.id === productId);
    if (!found) throw new Error('Produk tidak ditemukan');
    setProduct(found);
  }, [authApi]);

  useEffect(() => {
    let ignore = false;
    Promise.all([api('/categories'), isNew ? null : authApi('/admin/products')])
      .then(([categoryData, productData]) => {
        if (ignore) return;
        setCategories(categoryData.categories);
        if (productData) {
          const found = productData.products.find((item) => item.id === id);
          if (found) setProduct(found);
          else setError('Produk tidak ditemukan');
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id, isNew, authApi]);

  const refresh = () => reload(product.id).catch((err) => setError(err.message));

  const onInfoSaved = (saved) => {
    if (isNew) {
      navigate(`/admin/produk/${saved.id}`, { replace: true });
      return;
    }
    setProduct(saved);
  };

  const colors = product ? [...new Set(product.variants.map((variant) => variant.color))] : [];
  const sizes = product ? SIZES.filter((size) => product.variants.some((variant) => variant.size === size)) : [];
  const imageOf = (color, view) => product.images.find((image) => image.color.toLowerCase() === color.toLowerCase() && image.view === view);
  const missingFront = colors.filter((color) => !imageOf(color, 'depan'));
  const ready = product && colors.length > 0 && missingFront.length === 0;

  const toggleActive = async () => {
    setIsToggling(true);
    setError('');
    setNotice('');
    try {
      const data = await authApi(`/products/${product.id}`, json('PATCH', { isActive: !product.is_active }));
      setProduct(data.product);
      setNotice(data.product.is_active ? 'Produk sudah tampil di toko.' : 'Produk disembunyikan dari toko.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsToggling(false);
    }
  };

  if (isLoading) return <div role="status" className="mx-auto h-96 max-w-3xl rounded-3xl bg-white motion-safe:animate-pulse"><span className="sr-only">Memuat...</span></div>;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/admin/produk" className="text-sm text-accent">← Semua produk</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{isNew ? 'Tambah produk' : product?.name ?? 'Produk'}</h1>
        {product && (
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${product.is_active ? 'bg-green-100 text-green-800' : 'bg-neutral-200 text-neutral-700'}`}>
            {product.is_active ? 'Tampil di toko' : 'Disembunyikan'}
          </span>
        )}
      </div>

      {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

      {(isNew || product) && (
        <Step number={1} title="Info produk" done={Boolean(product)} note="Nama, kategori, harga, dan deskripsi yang dilihat pelanggan.">
          <InfoForm
            key={product?.id ?? 'baru'}
            product={product}
            // kategori nonaktif tidak ada di daftar, tapi produk lama tetap harus menampilkannya
            categories={product?.category && !categories.some((category) => category.id === product.category.id)
              ? [...categories, product.category]
              : categories}
            onSaved={onInfoSaved}
            onCategoryAdded={(category) => setCategories([...categories, category])}
          />
        </Step>
      )}

      {product && (
        <>
          <Step number={2} title="Warna & ukuran" done={colors.length > 0} note="Setiap warna punya ukuran dan stok sendiri.">
            {colors.length > 0 && (
              <div className="mb-4 overflow-x-auto">
                <table className="w-full border-separate border-spacing-1 text-sm">
                  <thead>
                    <tr>
                      <th scope="col" className="text-left text-xs font-medium text-[#6B6B6B]">Warna ↓ / Ukuran →</th>
                      {sizes.map((size) => <th key={size} scope="col" className="min-w-10 text-xs font-medium text-[#6B6B6B]">{size}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {colors.map((color) => (
                      <tr key={color}>
                        <th scope="row" className="pr-1 text-left font-normal">{color}</th>
                        {sizes.map((size) => {
                          const variant = product.variants.find((item) => item.color === color && item.size === size);
                          return (
                            <td key={size} className={`rounded-xl px-1 py-2 text-center font-semibold ${variant ? 'bg-[#F7F7FB]' : 'text-[#C4C4C4]'}`}>
                              {variant ? variant.stock : '–'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-[#6B6B6B]">
                  Untuk menambah atau mengurangi stok warna yang sudah ada, buka halaman <Link to="/admin/stok" className="text-accent">Stok</Link>.
                </p>
              </div>
            )}
            <VariantForm product={product} onAdded={refresh} />
          </Step>

          <Step
            number={3}
            title="Foto"
            done={ready}
            note="Foto depan wajib untuk setiap warna. Format PNG, JPG, atau WebP, maksimal 2 MB. Latar polos terlihat paling rapi."
          >
            {colors.length === 0
              ? <p className="text-sm text-[#6B6B6B]">Tambah warna dulu di langkah 2.</p>
              : (
                <div className="space-y-5">
                  {colors.map((color) => (
                    <div key={color}>
                      <p className="mb-2 text-sm font-medium">{color}</p>
                      <div className="grid grid-cols-3 gap-3">
                        {VIEWS.map(([view, label, required]) => (
                          <PhotoSlot
                            key={view}
                            product={product}
                            color={color}
                            view={view}
                            label={label}
                            required={required}
                            image={imageOf(color, view)}
                            onChanged={refresh}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </Step>

          <section className={`${card} flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <h2 className="font-semibold">{product.is_active ? 'Produk sedang tampil di toko' : 'Tampilkan di toko'}</h2>
              <p className="text-sm text-[#6B6B6B]">
                {product.is_active && 'Pelanggan bisa melihat dan membeli produk ini.'}
                {!product.is_active && ready && 'Semua sudah lengkap. Produk siap dilihat pelanggan.'}
                {!product.is_active && !ready && colors.length === 0 && 'Tambah minimal satu warna dulu.'}
                {!product.is_active && !ready && colors.length > 0 && `Foto depan belum ada untuk: ${missingFront.join(', ')}.`}
              </p>
            </div>
            <button
              type="button"
              disabled={isToggling || (!product.is_active && !ready)}
              onClick={toggleActive}
              className={product.is_active
                ? 'rounded-full border border-[#EDEDED] px-5 py-2 text-sm font-medium hover:bg-[#F3F3F3] disabled:opacity-50'
                : 'rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-40'}
            >
              {isToggling ? 'Menyimpan...' : product.is_active ? 'Sembunyikan dari toko' : 'Tampilkan di toko'}
            </button>
          </section>
          {product.is_active && (
            <a href={`/produk/${product.slug}`} target="_blank" rel="noreferrer" className="block text-center text-sm text-accent">
              Lihat halaman produk di toko ↗
            </a>
          )}
          <DeleteProduct product={product} onDeleted={() => navigate('/admin/produk', { replace: true })} />
        </>
      )}
    </div>
  );
}
