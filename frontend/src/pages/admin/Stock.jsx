import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import RequiredMark from '../../components/RequiredMark.jsx';

// Arti warna setiap kotak stok, ditulis dengan bahasa sehari-hari
const LEVELS = {
  habis: { label: 'Habis', cell: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500', note: 'stok 0, tidak bisa dibeli' },
  menipis: { label: 'Hampir habis', cell: 'bg-amber-50 text-amber-800 ring-amber-200', dot: 'bg-amber-500', note: 'sudah di batas minimum, segera tambah' },
  aman: { label: 'Cukup', cell: 'bg-white text-[#171717] ring-[#EDEDED]', dot: 'bg-green-500', note: 'stok masih banyak' },
};

const levelOf = (variant) => {
  if (variant.stock === 0) return 'habis';
  if (variant.stock <= variant.min_stock) return 'menipis';
  return 'aman';
};

const FILTERS = [
  ['semua', 'Semua produk'],
  ['perlu', 'Perlu ditambah'],
];

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const bySize = (a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b);

const formatDate = (value) => new Date(value).toLocaleDateString('id-ID', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});

// Kelompokkan varian per produk, lalu susun warna (baris) × ukuran (kolom)
const groupByProduct = (variants) => {
  const products = new Map();
  variants.forEach((variant) => {
    const product = products.get(variant.product.id) ?? { id: variant.product.id, name: variant.product.name, variants: [] };
    product.variants.push(variant);
    products.set(variant.product.id, product);
  });
  return [...products.values()].map((product) => ({
    ...product,
    colors: [...new Set(product.variants.map((variant) => variant.color))],
    sizes: [...new Set(product.variants.map((variant) => variant.size))].sort(bySize),
    total: product.variants.reduce((sum, variant) => sum + variant.stock, 0),
    needs: product.variants.filter((variant) => levelOf(variant) !== 'aman').length,
  }));
};

const EMPTY_FORM = { type: 'masuk', qty: '', unitCost: '', note: '' };

// Form ubah stok untuk satu kotak (satu warna + ukuran)
function AdjustForm({ variant, onSave, onCancel, isBusy }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const qty = Number(form.qty) || 0;
  const isAdd = form.type === 'masuk';
  const after = isAdd ? variant.stock + qty : variant.stock - qty;
  const tooMany = !isAdd && qty > variant.stock;

  const set = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = (event) => {
    event.preventDefault();
    const body = { variantId: variant.id, type: form.type, qty };
    if (isAdd && form.unitCost !== '') body.unitCost = Number(form.unitCost);
    if (form.note.trim()) body.note = form.note.trim();
    onSave(body);
  };

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl border border-accent/30 bg-accent-soft/50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-semibold">
          {variant.product.name} · {variant.color} · ukuran {variant.size}
          <span className="block text-sm font-normal text-[#6B6B6B]">Stok sekarang: <span className="font-semibold text-[#171717]">{variant.stock}</span></span>
        </p>
        <button type="button" onClick={onCancel} className="rounded-full px-3 py-1 text-sm text-[#6B6B6B] hover:bg-white">Tutup ✕</button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Mau melakukan apa?">
        {[
          ['masuk', 'Tambah stok', 'Barang baru datang dari pemasok'],
          ['keluar', 'Kurangi stok', 'Barang rusak, hilang, atau salah hitung'],
        ].map(([value, label, note]) => (
          <label key={value} className="cursor-pointer rounded-2xl border border-[#EDEDED] bg-white p-3 has-checked:border-accent has-checked:ring-2 has-checked:ring-accent/20">
            <input type="radio" name="type" value={value} checked={form.type === value} onChange={() => set('type', value)} className="sr-only" />
            <span className="block font-medium">{value === 'masuk' ? '＋' : '－'} {label}</span>
            <span className="block text-xs text-[#6B6B6B]">{note}</span>
          </label>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`qty-${variant.id}`} className="text-sm font-medium">
            Berapa {isAdd ? 'yang ditambah' : 'yang dikurangi'}?<RequiredMark />
          </label>
          <input
            id={`qty-${variant.id}`}
            type="number"
            required
            min={1}
            max={isAdd ? 100000 : variant.stock}
            value={form.qty}
            onChange={(event) => set('qty', event.target.value)}
            placeholder="Jumlah"
            className="mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2"
          />
          {isAdd && (
            <div className="mt-2 flex gap-2">
              {[5, 10, 20].map((n) => (
                <button key={n} type="button" onClick={() => set('qty', String(qty + n))} className="rounded-full border border-[#EDEDED] bg-white px-3 py-1 text-xs hover:border-accent">
                  +{n}
                </button>
              ))}
            </div>
          )}
        </div>

        {isAdd
          ? (
            <label className="text-sm font-medium">
              Harga beli per potong <span className="font-normal text-neutral-500">(boleh dikosongkan)</span>
              <input
                type="number"
                min={0}
                max={100000000}
                value={form.unitCost}
                onChange={(event) => set('unitCost', event.target.value)}
                placeholder="Contoh: 45000"
                className="mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal"
              />
              <span className="mt-1 block text-xs font-normal text-neutral-500">Diisi kalau mau dicatat sebagai pengeluaran di laporan keuangan.</span>
            </label>
          )
          : (
            <label className="text-sm font-medium">
              Kenapa dikurangi?<RequiredMark />
              <input
                required
                minLength={3}
                maxLength={500}
                value={form.note}
                onChange={(event) => set('note', event.target.value)}
                placeholder="Contoh: robek, hilang, salah hitung"
                className="mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal"
              />
            </label>
          )}

        {isAdd && (
          <label className="text-sm font-medium sm:col-span-2">
            Catatan <span className="font-normal text-neutral-500">(boleh dikosongkan)</span>
            <input
              minLength={3}
              maxLength={500}
              value={form.note}
              onChange={(event) => set('note', event.target.value)}
              placeholder="Contoh: kiriman pemasok 16 Des"
              className="mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal"
            />
          </label>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3">
        <p className={`flex-1 text-sm ${tooMany ? 'text-red-700' : ''}`}>
          {qty === 0 && 'Isi jumlahnya dulu.'}
          {qty > 0 && tooMany && `Stok hanya ${variant.stock}, tidak bisa dikurangi ${qty}.`}
          {qty > 0 && !tooMany && (
            <>
              Stok akan berubah dari <span className="font-semibold">{variant.stock}</span> menjadi <span className="font-semibold text-accent">{after}</span>
              {isAdd && Number(form.unitCost) > 0 && <> · pengeluaran {formatRupiah(qty * Number(form.unitCost))}</>}
            </>
          )}
        </p>
        <button type="submit" disabled={isBusy || tooMany || qty === 0} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-40">
          {isBusy ? 'Menyimpan...' : 'Simpan perubahan'}
        </button>
      </div>
    </form>
  );
}

// Satu kartu produk: tabel warna × ukuran. Klik angka untuk mengubah stok.
function ProductCard({ product, editingId, onEdit, onSave, onCancel, busyId }) {
  const editing = product.variants.find((variant) => variant.id === editingId);
  const find = (color, size) => product.variants.find((variant) => variant.color === color && variant.size === size);

  return (
    <li className="rounded-3xl bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">{product.name}</h3>
        <p className="text-sm text-[#6B6B6B]">
          Total <span className="font-semibold text-[#171717]">{product.total}</span> potong
          {product.needs > 0 && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">{product.needs} perlu ditambah</span>}
        </p>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-separate border-spacing-1 text-sm sm:border-spacing-1.5">
          <thead>
            <tr>
              <th scope="col" className="text-left text-xs font-medium text-[#6B6B6B]">Warna ↓ / Ukuran →</th>
              {product.sizes.map((size) => <th key={size} scope="col" className="min-w-10 text-xs font-medium text-[#6B6B6B]"><span className="sr-only">Ukuran </span>{size}</th>)}
            </tr>
          </thead>
          <tbody>
            {product.colors.map((color) => (
              <tr key={color}>
                <th scope="row" className="pr-1 text-left font-normal leading-tight">{color}</th>
                {product.sizes.map((size) => {
                  const variant = find(color, size);
                  if (!variant) return <td key={size} className="text-center text-[#C4C4C4]">–</td>;
                  const level = LEVELS[levelOf(variant)];
                  const isActive = variant.id === editingId;
                  return (
                    <td key={size}>
                      <button
                        type="button"
                        onClick={() => onEdit(variant.id)}
                        aria-label={`${color} ukuran ${size}: stok ${variant.stock}, ${level.label}. Klik untuk ubah`}
                        className={`w-full rounded-xl px-1 py-2 text-center font-semibold ring-1 transition hover:ring-2 hover:ring-accent ${level.cell} ${isActive ? 'ring-2 ring-accent!' : ''}`}
                      >
                        {variant.stock}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && <AdjustForm key={editing.id} variant={editing} onSave={onSave} onCancel={onCancel} isBusy={busyId === editing.id} />}
    </li>
  );
}

// Riwayat ditulis sebagai kalimat: "Terjual 1 · pesanan ORD-..." atau "Ditambah 10 oleh Uji Gudang"
function describe(movement) {
  const isIn = movement.type === 'masuk';
  if (movement.order) {
    return isIn ? `Kembali ${movement.qty} karena pesanan ${movement.order.order_number} dibatalkan` : `Terjual ${movement.qty} · pesanan ${movement.order.order_number}`;
  }
  const who = movement.creator ? ` oleh ${movement.creator.name}` : '';
  return isIn ? `Ditambah ${movement.qty}${who}` : `Dikurangi ${movement.qty}${who}`;
}

function MovementList({ movements }) {
  if (movements.length === 0) {
    return <p className="mt-4 text-center text-sm text-[#6B6B6B]">Belum ada perubahan stok.</p>;
  }

  return (
    <ul className="mt-4 divide-y divide-[#EDEDED] rounded-3xl bg-white">
      {movements.map((movement) => {
        const isIn = movement.type === 'masuk';
        return (
          <li key={movement.id} className="flex items-start gap-3 p-4 text-sm">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full font-semibold ${isIn ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {isIn ? '+' : '−'}{movement.qty}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{describe(movement)}</p>
              <p className="text-xs text-[#6B6B6B]">
                {movement.variant.product.name} · {movement.variant.color} · {movement.variant.size}
                {movement.note && ` · "${movement.note}"`}
                {movement.unit_cost > 0 && ` · harga beli ${formatRupiah(movement.unit_cost)}/potong`}
              </p>
            </div>
            <span className="shrink-0 text-xs text-[#6B6B6B]">{formatDate(movement.created_at)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function Stock() {
  const { authApi } = useAuth();
  const [variants, setVariants] = useState(null);
  const [movements, setMovements] = useState(null);
  const [filter, setFilter] = useState('semua');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const load = useCallback(() => Promise.all([authApi('/admin/stock'), authApi('/admin/stock/movements')])
    .then(([stock, history]) => {
      setVariants(stock.variants);
      setMovements(history.movements);
    })
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (body) => {
    setBusyId(body.variantId);
    setError('');
    setNotice('');
    try {
      const { variant } = await authApi('/admin/stock/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setNotice(`Tersimpan. Stok ${variant.product.name} ${variant.color} ukuran ${variant.size} sekarang ${variant.stock}.`);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const keyword = search.trim().toLowerCase();
  const products = groupByProduct(variants ?? [])
    .filter((product) => filter === 'semua' || product.needs > 0)
    .filter((product) => !keyword
      || product.name.toLowerCase().includes(keyword)
      || product.colors.some((color) => color.toLowerCase().includes(keyword)));

  const count = (level) => (variants ?? []).filter((variant) => levelOf(variant) === level).length;
  const totalUnits = (variants ?? []).reduce((total, variant) => total + variant.stock, 0);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold">Stok barang</h1>
      <p className="text-sm text-[#6B6B6B]">
        Angka di tabel adalah jumlah barang yang tersedia. <span className="font-medium text-[#171717]">Klik angkanya</span> untuk menambah atau mengurangi stok.
        Stok otomatis berkurang saat ada pesanan, dan kembali saat pesanan dibatalkan.
      </p>

      {variants && (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-3xl bg-white p-4">
            <p className="text-xs text-[#6B6B6B]">Total barang di gudang</p>
            <p className="text-2xl font-semibold">{totalUnits.toLocaleString('id-ID')} <span className="text-sm font-normal text-[#6B6B6B]">potong</span></p>
          </div>
          <button type="button" onClick={() => setFilter('perlu')} className="rounded-3xl bg-white p-4 text-left ring-amber-200 hover:ring-2">
            <p className="text-xs text-[#6B6B6B]">Hampir habis</p>
            <p className="text-2xl font-semibold text-amber-700">{count('menipis')} <span className="text-sm font-normal text-[#6B6B6B]">jenis</span></p>
          </button>
          <button type="button" onClick={() => setFilter('perlu')} className="rounded-3xl bg-white p-4 text-left ring-red-200 hover:ring-2">
            <p className="text-xs text-[#6B6B6B]">Habis</p>
            <p className="text-2xl font-semibold text-red-700">{count('habis')} <span className="text-sm font-normal text-[#6B6B6B]">jenis</span></p>
          </button>
        </div>
      )}

      {/* keterangan arti warna kotak */}
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#6B6B6B]">
        {Object.values(LEVELS).map((level) => (
          <li key={level.label} className="flex items-center gap-1.5">
            <span className={`size-2.5 rounded-full ${level.dot}`} />
            <span><span className="font-medium text-[#171717]">{level.label}</span>: {level.note}</span>
          </li>
        ))}
      </ul>

      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!variants && !error && (
        <div role="status" className="mt-6 h-64 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat stok...</span>
        </div>
      )}

      {variants && (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Saring produk" className="flex gap-2">
              {FILTERS.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                  className="shrink-0 rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="w-full sm:ml-auto sm:w-64">
              <span className="sr-only">Cari nama produk atau warna</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama produk atau warna"
                className="w-full rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm"
              />
            </label>
          </div>

          {products.length === 0
            ? <p className="py-8 text-center text-sm text-[#6B6B6B]">Tidak ada produk yang cocok.</p>
            : (
              <ul className="mt-4 space-y-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    editingId={editingId}
                    onEdit={(id) => {
                      setNotice('');
                      setEditingId(id === editingId ? null : id);
                    }}
                    onSave={save}
                    onCancel={() => setEditingId(null)}
                    busyId={busyId}
                  />
                ))}
              </ul>
            )}

          <div className="mt-10 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">Riwayat perubahan stok</h2>
              <p className="text-sm text-[#6B6B6B]">Semua barang masuk dan keluar, terbaru di atas</p>
            </div>
            <button type="button" onClick={() => setShowHistory(!showHistory)} aria-expanded={showHistory} className="rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm">
              {showHistory ? 'Sembunyikan' : `Tampilkan (${movements.length})`}
            </button>
          </div>
          {showHistory && <MovementList movements={movements} />}
        </>
      )}
    </div>
  );
}
