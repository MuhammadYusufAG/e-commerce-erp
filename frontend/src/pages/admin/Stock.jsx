import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import RequiredMark from '../../components/RequiredMark.jsx';

const levelOf = (variant) => {
  if (variant.stock === 0) return 'habis';
  if (variant.stock <= variant.min_stock) return 'menipis';
  return 'aman';
};

const LEVEL_BADGE = {
  habis: ['Habis', 'bg-red-100 text-red-700'],
  menipis: ['Menipis', 'bg-amber-100 text-amber-800'],
  aman: ['Aman', 'bg-green-100 text-green-800'],
};

const FILTERS = [
  ['semua', 'Semua'],
  ['menipis', 'Menipis'],
  ['habis', 'Habis'],
];

const formatDate = (value) => new Date(value).toLocaleDateString('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

const EMPTY_FORM = { type: 'masuk', qty: '', unitCost: '', note: '' };

// Form ubah stok untuk satu varian. Barang keluar wajib diberi alasan.
function AdjustForm({ variant, onSave, onCancel, isBusy }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirming, setConfirming] = useState(false);
  const qty = Number(form.qty) || 0;
  const after = form.type === 'masuk' ? variant.stock + qty : variant.stock - qty;
  const tooMany = form.type === 'keluar' && qty > variant.stock;

  const update = (field) => (event) => {
    setConfirming(false);
    setForm({ ...form, [field]: event.target.value });
  };

  const submit = (event) => {
    event.preventDefault();
    if (!confirming) {
      setConfirming(true);
      return;
    }
    const body = { variantId: variant.id, type: form.type, qty };
    if (form.type === 'masuk' && form.unitCost !== '') body.unitCost = Number(form.unitCost);
    if (form.note.trim()) body.note = form.note.trim();
    onSave(body);
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-[#F7F7FB] p-4 sm:grid-cols-2">
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium">Jenis<RequiredMark /></legend>
        <div className="mt-1 flex gap-2">
          {[['masuk', 'Barang masuk'], ['keluar', 'Barang keluar']].map(([value, label]) => (
            <label key={value} className="cursor-pointer rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm has-checked:border-accent has-checked:bg-accent has-checked:text-white">
              <input type="radio" name="type" value={value} checked={form.type === value} onChange={update('type')} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="text-sm font-medium">
        Jumlah<RequiredMark />
        <input
          type="number"
          required
          min={1}
          max={form.type === 'keluar' ? variant.stock : 100000}
          value={form.qty}
          onChange={update('qty')}
          placeholder="Contoh: 10"
          className="mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal"
        />
      </label>

      {form.type === 'masuk' && (
        <label className="text-sm font-medium">
          Harga beli per unit <span className="font-normal text-neutral-500">(opsional)</span>
          <input
            type="number"
            min={0}
            max={100000000}
            value={form.unitCost}
            onChange={update('unitCost')}
            placeholder="Contoh: 45000"
            className="mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal"
          />
          <span className="mt-1 block text-xs font-normal text-neutral-500">Kalau diisi, otomatis dicatat sebagai pengeluaran pembelian stok.</span>
        </label>
      )}

      <label className={`text-sm font-medium ${form.type === 'masuk' ? 'sm:col-span-2' : ''}`}>
        {form.type === 'keluar' ? <>Alasan<RequiredMark /></> : <>Catatan <span className="font-normal text-neutral-500">(opsional)</span></>}
        <input
          required={form.type === 'keluar'}
          minLength={3}
          maxLength={500}
          value={form.note}
          onChange={update('note')}
          placeholder={form.type === 'keluar' ? 'Contoh: rusak, hilang, koreksi hitung' : 'Contoh: kiriman pemasok 16 Des'}
          className="mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        {qty > 0 && (
          <p className={`text-sm ${tooMany ? 'text-red-700' : ''}`}>
            {tooMany
              ? `Stok hanya ${variant.stock}, tidak bisa keluar ${qty}.`
              : <>Stok <span className="font-semibold">{variant.stock}</span> → <span className="font-semibold text-accent">{after}</span>
                {form.type === 'masuk' && Number(form.unitCost) > 0 && <> · pengeluaran {formatRupiah(qty * Number(form.unitCost))}</>}</>}
          </p>
        )}
        <div className="ml-auto flex gap-2">
          <button type="button" disabled={isBusy} onClick={onCancel} className="rounded-full px-4 py-2 text-sm hover:bg-white">
            Batal
          </button>
          <button type="submit" disabled={isBusy || tooMany} className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            {isBusy ? 'Menyimpan...' : confirming ? 'Ya, simpan' : 'Simpan'}
          </button>
        </div>
      </div>
    </form>
  );
}

function StockList({ variants, editingId, setEditingId, onSave, busyId }) {
  return (
    <ul className="divide-y divide-[#EDEDED] rounded-3xl bg-white">
      {variants.map((variant) => {
        const [badgeLabel, badgeClass] = LEVEL_BADGE[levelOf(variant)];
        const isEditing = editingId === variant.id;
        return (
          <li key={variant.id} className="p-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {/* di HP nama produk memakai satu baris penuh, angka dan tombol turun ke bawah */}
              <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                <p className="truncate font-medium">{variant.product.name}</p>
                <p className="text-xs text-[#6B6B6B]">{variant.color} · {variant.size} · {variant.sku}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-lg font-semibold">{variant.stock}</p>
                <p className="text-xs text-[#6B6B6B]">min {variant.min_stock}</p>
              </div>
              <span className={`w-20 rounded-full px-3 py-1 text-center text-xs font-medium ${badgeClass}`}>{badgeLabel}</span>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setEditingId(variant.id)}
                  className="ml-auto rounded-full border border-[#EDEDED] px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent sm:ml-0"
                >
                  Ubah stok
                </button>
              )}
            </div>
            {isEditing && (
              <div className="mt-3">
                <AdjustForm variant={variant} onSave={onSave} onCancel={() => setEditingId(null)} isBusy={busyId === variant.id} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function MovementList({ movements }) {
  if (movements.length === 0) {
    return <p className="mt-4 text-center text-sm text-[#6B6B6B]">Belum ada pergerakan stok.</p>;
  }

  return (
    <ul className="mt-4 divide-y divide-[#EDEDED] rounded-3xl bg-white">
      {movements.map((movement) => {
        const isIn = movement.type === 'masuk';
        const source = movement.order
          ? `Pesanan ${movement.order.order_number}`
          : `Manual${movement.creator ? ` oleh ${movement.creator.name}` : ''}`;
        return (
          <li key={movement.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 text-sm">
            <span className={`w-14 shrink-0 text-lg font-semibold ${isIn ? 'text-green-700' : 'text-red-700'}`}>
              {isIn ? '+' : '−'}{movement.qty}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {movement.variant.product.name} · {movement.variant.color} {movement.variant.size}
              </p>
              <p className="text-xs text-[#6B6B6B]">
                {source}
                {movement.note && ` · ${movement.note}`}
                {movement.unit_cost > 0 && ` · beli ${formatRupiah(movement.unit_cost)}/unit`}
              </p>
            </div>
            <span className="text-xs text-[#6B6B6B]">{formatDate(movement.created_at)}</span>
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
      const data = await authApi('/admin/stock/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const { variant } = data;
      setNotice(`Stok ${variant.product.name} ${variant.color} ${variant.size} sekarang ${variant.stock}.`);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const keyword = search.trim().toLowerCase();
  const shown = (variants ?? [])
    .filter((variant) => filter === 'semua' || levelOf(variant) === filter)
    .filter((variant) => !keyword
      || variant.product.name.toLowerCase().includes(keyword)
      || variant.sku.toLowerCase().includes(keyword)
      || variant.color.toLowerCase().includes(keyword));

  const count = (level) => (variants ?? []).filter((variant) => level === 'semua' || levelOf(variant) === level).length;
  const totalUnits = (variants ?? []).reduce((total, variant) => total + variant.stock, 0);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-semibold">Stok</h1>
      <p className="text-sm text-[#6B6B6B]">Catat barang masuk dan keluar. Penjualan dan pembatalan pesanan tercatat otomatis.</p>

      {variants && (
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ['Total unit', totalUnits.toLocaleString('id-ID'), 'text-[#171717]'],
            ['Varian', count('semua'), 'text-[#171717]'],
            ['Menipis', count('menipis'), 'text-amber-700'],
            ['Habis', count('habis'), 'text-red-700'],
          ].map(([label, value, color]) => (
            <div key={label} className="rounded-3xl bg-white p-4">
              <p className="text-xs text-[#6B6B6B]">{label}</p>
              <p className={`text-2xl font-semibold ${color}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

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
            <div role="group" aria-label="Saring stok" className="flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {FILTERS.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                  className="shrink-0 rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
                >
                  {label} <span className="opacity-70">({count(key)})</span>
                </button>
              ))}
            </div>
            <label className="w-full sm:ml-auto sm:w-64">
              <span className="sr-only">Cari produk, warna, atau SKU</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari produk, warna, atau SKU"
                className="w-full rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm"
              />
            </label>
          </div>

          <div className="mt-4">
            {shown.length === 0
              ? <p className="py-8 text-center text-sm text-[#6B6B6B]">Tidak ada varian yang cocok.</p>
              : <StockList variants={shown} editingId={editingId} setEditingId={setEditingId} onSave={save} busyId={busyId} />}
          </div>

          <h2 className="mt-10 text-lg font-semibold">Riwayat pergerakan stok</h2>
          <p className="text-sm text-[#6B6B6B]">100 catatan terbaru</p>
          <MovementList movements={movements} />
        </>
      )}
    </div>
  );
}
