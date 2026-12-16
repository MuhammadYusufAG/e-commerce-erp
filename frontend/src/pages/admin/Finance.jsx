import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import RequiredMark from '../../components/RequiredMark.jsx';

const card = 'rounded-3xl bg-white p-5';
const input = 'mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 text-sm font-normal';

const PERIODS = [
  ['bulan-ini', 'Bulan ini'],
  ['bulan-lalu', 'Bulan lalu'],
  ['tahun-ini', 'Tahun ini'],
  ['semua', 'Semua'],
  ['pilih', 'Pilih tanggal'],
];
const TYPES = [
  ['semua', 'Semua'],
  ['pemasukan', 'Pemasukan'],
  ['pengeluaran', 'Pengeluaran'],
];
const CATEGORY_HINTS = {
  pemasukan: ['modal', 'penjualan langsung', 'lain-lain'],
  pengeluaran: ['pembelian stok', 'gaji', 'listrik dan internet', 'sewa', 'pengemasan', 'iklan', 'refund', 'lain-lain'],
};

// tanggal hari ini menurut waktu Jakarta (UTC+7), bentuk YYYY-MM-DD
const jakartaToday = () => new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);

const periodRange = (period, custom) => {
  const today = jakartaToday();
  const [year, month] = today.split('-').map(Number);
  const iso = (date) => date.toISOString().slice(0, 10);
  if (period === 'bulan-ini') return { from: `${today.slice(0, 7)}-01`, to: today };
  if (period === 'bulan-lalu') {
    return { from: iso(new Date(Date.UTC(year, month - 2, 1))), to: iso(new Date(Date.UTC(year, month - 1, 0))) };
  }
  if (period === 'tahun-ini') return { from: `${year}-01-01`, to: today };
  if (period === 'pilih') return custom;
  return {};
};

const formatDate = (value) => new Date(`${value}T00:00:00`)
  .toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

// Total per kategori sebagai batang mendatar
function CategoryBreakdown({ title, entries, barClass }) {
  const totals = {};
  entries.forEach((entry) => {
    totals[entry.category] = (totals[entry.category] ?? 0) + entry.amount;
  });
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const max = rows[0]?.[1] ?? 0;

  return (
    <section className={card}>
      <h2 className="font-semibold">{title}</h2>
      {rows.length === 0
        ? <p className="mt-3 text-sm text-[#6B6B6B]">Belum ada catatan.</p>
        : (
          <ul className="mt-3 space-y-3">
            {rows.map(([name, amount]) => (
              <li key={name}>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="capitalize">{name}</span>
                  <span className="font-semibold">{formatRupiah(amount)}</span>
                </div>
                <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-[#F1F1F6]">
                  <div className={`h-2 rounded-full ${barClass}`} style={{ width: `${(amount / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}

// Form catatan manual (biaya gaji, listrik, modal, dan sebagainya)
function EntryForm({ onSaved, onCancel }) {
  const { authApi } = useAuth();
  const [form, setForm] = useState({
    type: 'pengeluaran', category: '', amount: '', entryDate: jakartaToday(), note: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      const { note, amount, ...rest } = form;
      await authApi('/admin/finance/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...rest, amount: Number(amount), ...(note.trim() && { note }) }),
      });
      onSaved(form.entryDate);
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={`${card} mt-4 grid gap-3 sm:grid-cols-2`}>
      <fieldset className="text-sm font-medium sm:col-span-2">
        <legend>Jenis<RequiredMark /></legend>
        <div className="mt-1 flex gap-2">
          {TYPES.slice(1).map(([value, label]) => (
            <label key={value} className="cursor-pointer rounded-full border border-[#EDEDED] px-4 py-2 font-normal has-checked:border-accent has-checked:bg-accent has-checked:text-white">
              <input type="radio" name="type" value={value} checked={form.type === value} onChange={set('type')} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="text-sm font-medium">
        Kategori<RequiredMark />
        <input required minLength={3} maxLength={50} list="kategori-keuangan" value={form.category} onChange={set('category')} placeholder="Pilih atau ketik, contoh: gaji" className={input} />
        <datalist id="kategori-keuangan">
          {CATEGORY_HINTS[form.type].map((item) => <option key={item} value={item} aria-label={item} />)}
        </datalist>
      </label>
      <label className="text-sm font-medium">
        Jumlah (Rp)<RequiredMark />
        <input type="number" required min={1} max={1000000000} value={form.amount} onChange={set('amount')} placeholder="Contoh: 150000" className={input} />
        {Number(form.amount) > 0 && <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">{formatRupiah(Number(form.amount))}</span>}
      </label>
      <label className="text-sm font-medium">
        Tanggal<RequiredMark />
        <input type="date" required max={jakartaToday()} value={form.entryDate} onChange={set('entryDate')} className={input} />
      </label>
      <label className="text-sm font-medium">
        Keterangan
        <input minLength={3} maxLength={500} value={form.note} onChange={set('note')} placeholder="Contoh: Gaji admin bulan Desember" className={input} />
      </label>

      <p className="text-xs text-[#6B6B6B] sm:col-span-2">
        Penjualan yang sudah lunas dan pembelian stok tercatat otomatis, jadi tidak perlu dimasukkan lagi.
        Catatan yang sudah disimpan tidak bisa diubah, jadi periksa dulu.
      </p>
      {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</p>}

      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={isSaving} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isSaving ? 'Menyimpan...' : 'Simpan catatan'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">Batal</button>
      </div>
    </form>
  );
}

export default function Finance() {
  const { authApi } = useAuth();
  const [period, setPeriod] = useState('bulan-ini');
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [type, setType] = useState('semua');
  const [isAdding, setIsAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const [version, setVersion] = useState(0); // dinaikkan setelah menyimpan supaya data diambil ulang
  const [result, setResult] = useState({ key: null, summary: null, entries: [], error: '' });

  const range = periodRange(period, custom);
  const invalidRange = Boolean(range.from && range.to && range.from > range.to);
  const query = new URLSearchParams(Object.entries(range).filter(([, value]) => value)).toString();
  const key = `${query}#${version}`;

  useEffect(() => {
    if (invalidRange) return undefined;
    let ignore = false;
    const suffix = query ? `?${query}` : '';
    Promise.all([authApi(`/admin/finance/summary${suffix}`), authApi(`/admin/finance/entries${suffix}`)])
      .then(([summaryData, entryData]) => {
        if (!ignore) setResult({ key, summary: summaryData.summary, entries: entryData.entries, error: '' });
      })
      .catch((err) => {
        if (!ignore) setResult({ key, summary: null, entries: [], error: err.message });
      });
    return () => {
      ignore = true;
    };
  }, [key, query, invalidRange, authApi]);

  const isLoading = !invalidRange && result.key !== key;
  const { summary, entries, error } = result;
  const shown = entries.filter((entry) => type === 'semua' || entry.type === type);

  const onSaved = (entryDate) => {
    setIsAdding(false);
    const outside = (range.from && entryDate < range.from) || (range.to && entryDate > range.to);
    setNotice(outside ? 'Catatan tersimpan, tapi tanggalnya di luar periode yang sedang dilihat.' : 'Catatan tersimpan.');
    setVersion(version + 1);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Laporan Keuangan</h1>
          <p className="text-sm text-[#6B6B6B]">Uang masuk, uang keluar, dan selisihnya.</p>
        </div>
        {!isAdding && (
          <button type="button" onClick={() => { setIsAdding(true); setNotice(''); }} className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_rgba(27,44,193,0.3)]">
            + Catat transaksi
          </button>
        )}
      </div>

      {isAdding && <EntryForm onSaved={onSaved} onCancel={() => setIsAdding(false)} />}
      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

      <div role="group" aria-label="Periode" className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {PERIODS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={period === value}
            onClick={() => setPeriod(value)}
            className="shrink-0 rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      {period === 'pilih' && (
        <div className="mt-2 flex flex-wrap gap-3">
          <label className="text-sm font-medium">
            Dari
            <input type="date" value={custom.from} onChange={(event) => setCustom({ ...custom, from: event.target.value })} className={input} />
          </label>
          <label className="text-sm font-medium">
            Sampai
            <input type="date" value={custom.to} onChange={(event) => setCustom({ ...custom, to: event.target.value })} className={input} />
          </label>
        </div>
      )}
      {invalidRange && <p role="alert" className="mt-3 text-sm text-red-700">Tanggal awal tidak boleh melewati tanggal akhir.</p>}
      {!invalidRange && range.from && range.to && (
        <p className="mt-2 text-xs text-[#6B6B6B]">{formatDate(range.from)} – {formatDate(range.to)}</p>
      )}

      {isLoading && (
        <div role="status" className="mt-4">
          <span className="sr-only">Memuat laporan...</span>
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => <div key={n} className="h-28 rounded-3xl bg-white motion-safe:animate-pulse" />)}
          </div>
          <div className="mt-4 h-64 rounded-3xl bg-white motion-safe:animate-pulse" />
        </div>
      )}
      {!isLoading && !invalidRange && error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!isLoading && !invalidRange && summary && (
        <>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className={card}>
              <dt className="text-sm text-[#6B6B6B]">↓ Pemasukan</dt>
              <dd className="mt-1 text-2xl font-semibold text-green-700">{formatRupiah(summary.income)}</dd>
            </div>
            <div className={card}>
              <dt className="text-sm text-[#6B6B6B]">↑ Pengeluaran</dt>
              <dd className="mt-1 text-2xl font-semibold text-red-700">{formatRupiah(summary.expense)}</dd>
            </div>
            <div className="rounded-3xl bg-accent p-5 text-white">
              <dt className="text-sm text-white/80">{summary.profit < 0 ? 'Rugi (keluar lebih besar)' : 'Laba (sisa uang)'}</dt>
              <dd className="mt-1 text-2xl font-semibold">{formatRupiah(summary.profit)}</dd>
            </div>
          </dl>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <CategoryBreakdown title="Pemasukan per kategori" barClass="bg-accent" entries={entries.filter((entry) => entry.type === 'pemasukan')} />
            <CategoryBreakdown title="Pengeluaran per kategori" barClass="bg-[#7480EC]" entries={entries.filter((entry) => entry.type === 'pengeluaran')} />
          </div>

          <section className={`${card} mt-4`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">Daftar transaksi ({shown.length})</h2>
              <div role="group" aria-label="Saring jenis" className="flex gap-2">
                {TYPES.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={type === value}
                    onClick={() => setType(value)}
                    className="rounded-full border border-[#EDEDED] px-3 py-1.5 text-xs aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {shown.length === 0
              ? <p className="py-8 text-center text-sm text-[#6B6B6B]">Belum ada transaksi di periode ini.</p>
              : (
                <ul className="mt-3 divide-y divide-[#EDEDED]">
                  {shown.map((entry) => (
                    <li key={entry.id} className="flex items-start justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium capitalize">{entry.category}</p>
                        <p className="text-xs text-[#6B6B6B]">
                          {formatDate(entry.entry_date)}{entry.note && ` · ${entry.note}`}
                        </p>
                      </div>
                      <p className={`shrink-0 text-sm font-semibold ${entry.type === 'pemasukan' ? 'text-green-700' : 'text-red-700'}`}>
                        <span className="sr-only">{entry.type} </span>
                        {entry.type === 'pemasukan' ? '+' : '−'}{formatRupiah(entry.amount)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
          </section>
        </>
      )}
    </div>
  );
}
