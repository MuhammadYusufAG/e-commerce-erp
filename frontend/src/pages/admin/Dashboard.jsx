import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import VisitorSection from '../../components/VisitorSection.jsx';

// Gaya kartu kaca seperti referensi: putih tembus pandang di atas latar biru lembut
const card = 'rounded-3xl border border-white/70 bg-white/70 p-5 shadow-[0_8px_30px_rgba(27,44,193,0.06)] backdrop-blur-xl';

const ACCENT = '#1B2CC1';
const PREVIOUS = '#A3A3B5'; // pembanding: abu-abu, bukan warna seri kedua
const ACCENT_LIGHT = '#7480EC'; // biru muda untuk kategori kedua (lolos cek kontras dan buta warna)

const shortDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

// Rupiah ringkas untuk sumbu: Rp 50rb, Rp 1,2jt
const compactRupiah = (value) => {
  if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })}jt`;
  if (value >= 1_000) return `Rp ${Math.round(value / 1_000)}rb`;
  return `Rp ${value}`;
};

// Batas atas sumbu yang bulat: 1, 2, 5 × 10^n
const niceMax = (value) => {
  if (value <= 0) return 100_000;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 5, 10].find((n) => n * power >= value);
  return step * power;
};

const percentChange = (now, before) => {
  if (!before) return null;
  return ((now - before) / before) * 100;
};

function Delta({ now, before, label }) {
  const change = percentChange(now, before);
  if (change === null) return <span className="text-xs text-[#6B6B6B]">Belum ada data {label}</span>;
  const up = change >= 0;
  return (
    <span className="text-xs text-[#6B6B6B]">
      <span className={`font-semibold ${up ? 'text-green-700' : 'text-red-700'}`}>
        {up ? '▲' : '▼'} {Math.abs(change).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%
      </span>{' '}
      dibanding {label}
    </span>
  );
}

// Grafik garis pendapatan harian dengan garis bantu dan tooltip saat disorot
function RevenueChart({ daily }) {
  const [hover, setHover] = useState(null);
  // ukuran gambar dibuat kecil supaya teks sumbu tetap terbaca saat grafik mengecil di kartu
  const width = 420;
  const height = 240;
  const pad = { top: 12, right: 16, bottom: 26, left: 62 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = niceMax(Math.max(...daily.map((day) => Math.max(day.amount, day.previous))));
  const x = (index) => pad.left + (index / (daily.length - 1)) * plotW;
  const y = (value) => pad.top + plotH - (value / max) * plotH;
  const path = (key) => daily.map((day, index) => `${index ? 'L' : 'M'}${x(index)},${y(day[key])}`).join(' ');
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const labelEvery = Math.ceil(daily.length / 5);

  const onMove = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const svgX = ((event.clientX - box.left) / box.width) * width;
    const index = Math.round(((svgX - pad.left) / plotW) * (daily.length - 1));
    setHover(Math.max(0, Math.min(daily.length - 1, index)));
  };

  const active = hover === null ? null : daily[hover];

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full touch-none"
        role="img"
        aria-label="Grafik pendapatan harian 30 hari terakhir dibanding 30 hari sebelumnya"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke="#E6E7F2" strokeWidth="1" />
            <text x={pad.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" fontSize="11" fill="#6B6B6B">
              {compactRupiah(tick)}
            </text>
          </g>
        ))}
        {daily.map((day, index) => (index % labelEvery === 0 || index === daily.length - 1) && (
          <text key={day.date} x={x(index)} y={height - 8} textAnchor={index === daily.length - 1 ? 'end' : 'middle'} fontSize="11" fill="#6B6B6B">
            {shortDate(day.date)}
          </text>
        ))}

        <path d={`${path('amount')} L${x(daily.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={ACCENT} opacity="0.08" />
        <path d={path('previous')} fill="none" stroke={PREVIOUS} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <path d={path('amount')} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        {active && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + plotH} stroke="#C9CBE0" strokeWidth="1" />
            <circle cx={x(hover)} cy={y(active.previous)} r="4" fill={PREVIOUS} stroke="#fff" strokeWidth="2" />
            <circle cx={x(hover)} cy={y(active.amount)} r="5" fill={ACCENT} stroke="#fff" strokeWidth="2" />
          </g>
        )}
      </svg>

      {active && (
        <div
          className="pointer-events-none absolute top-0 rounded-xl bg-[#171717] px-3 py-2 text-xs text-white shadow-lg"
          style={{
            left: `${(x(hover) / width) * 100}%`,
            transform: hover > daily.length / 2 ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)',
          }}
        >
          <p className="font-semibold">{shortDate(active.date)}</p>
          <p className="mt-1 flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: ACCENT }} />{formatRupiah(active.amount)}</p>
          <p className="flex items-center gap-2 text-white/70"><span className="size-2 rounded-full" style={{ background: PREVIOUS }} />{formatRupiah(active.previous)} (periode lalu)</p>
        </div>
      )}

      {/* tampilan tabel untuk pembaca layar */}
      <table className="sr-only">
        <caption>Pendapatan harian</caption>
        <thead><tr><th>Tanggal</th><th>30 hari terakhir</th><th>Periode sebelumnya</th></tr></thead>
        <tbody>
          {daily.map((day) => (
            <tr key={day.date}><td>{day.date}</td><td>{day.amount}</td><td>{day.previous}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Cincin persentase seperti "Abandonment rate" di referensi
function Ring({ value, color, label, note }) {
  const radius = 26;
  const length = 2 * Math.PI * radius;
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 64 64" className="size-16 shrink-0 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={radius} fill="none" stroke="#E6E7F2" strokeWidth="6" />
        <circle
          cx="32" cy="32" r={radius} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${value * length} ${length}`}
        />
      </svg>
      <div>
        <p className="text-xl font-semibold">{(value * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%</p>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-[#6B6B6B]">{note}</p>
      </div>
    </div>
  );
}

const FUNNEL_LABEL = { dibuat: 'Pesanan dibuat', dibayar: 'Dibayar', dikirim: 'Dikirim', selesai: 'Selesai' };

function Funnel({ steps }) {
  const max = Math.max(1, steps[0].count);
  return (
    <div className="flex h-44 items-end gap-3 border-b border-[#E6E7F2] px-1">
      {steps.map((step, index) => {
        const share = step.count / max;
        return (
          <div key={step.key} className="group flex h-full flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-sm font-semibold">{step.count}</span>
            <div
              className="w-full max-w-12 rounded-t-[4px] transition-opacity group-hover:opacity-80"
              style={{ height: `${Math.max(share * 100, step.count ? 4 : 1)}%`, background: ACCENT, opacity: 1 - index * 0.18 }}
              title={`${FUNNEL_LABEL[step.key]}: ${step.count} (${Math.round(share * 100)}%)`}
            />
          </div>
        );
      })}
    </div>
  );
}

function TodoItem({ to, label, value, note }) {
  return (
    <Link to={to} className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 transition-colors hover:bg-white/20">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-white/70">{note}</span>
      </span>
      <span className="text-2xl font-semibold">{value}</span>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" className="grid gap-4 lg:grid-cols-3">
      <span className="sr-only">Memuat dashboard...</span>
      <div className={`${card} h-80 lg:col-span-2 motion-safe:animate-pulse`} />
      <div className={`${card} h-80 motion-safe:animate-pulse`} />
      <div className={`${card} h-60 lg:col-span-2 motion-safe:animate-pulse`} />
      <div className={`${card} h-60 motion-safe:animate-pulse`} />
    </div>
  );
}

export default function Dashboard() {
  const { user, authApi } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    authApi('/admin/dashboard')
      .then((result) => {
        if (!ignore) setData(result.dashboard);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [authApi]);

  const can = (...roles) => roles.includes(user.role);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[#6B6B6B]">Halo, {user.name}</p>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
        </div>
        {data && (
          <span className="rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm backdrop-blur-xl">
            {shortDate(data.period.start)} – {shortDate(data.period.end)} · {data.period.days} hari terakhir
          </span>
        )}
      </div>

      {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!data && !error && <DashboardSkeleton />}

      {data && (
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Pendapatan, hanya dikirim server untuk super admin dan keuangan */}
          {data.revenue && (
            <section className={`${card} lg:col-span-2`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-medium text-[#6B6B6B]">Pendapatan</h2>
                  <p className="text-3xl font-semibold">{formatRupiah(data.revenue.total)}</p>
                  <Delta now={data.revenue.total} before={data.revenue.previous} label="30 hari sebelumnya" />
                </div>
                <div className="flex gap-4 text-xs text-[#6B6B6B]">
                  <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded" style={{ background: ACCENT }} />30 hari terakhir</span>
                  <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded" style={{ background: PREVIOUS }} />Periode sebelumnya</span>
                </div>
              </div>

              <div className="mt-4 grid gap-5 md:grid-cols-[1fr_200px]">
                <RevenueChart daily={data.revenue.daily} />
                <div>
                  <h3 className="text-sm font-medium">Per kategori</h3>
                  {data.categories.length === 0
                    ? <p className="mt-2 text-xs text-[#6B6B6B]">Belum ada penjualan yang dibayar.</p>
                    : (
                      <ul className="mt-2 space-y-3">
                        {data.categories.map((category) => {
                          const total = data.categories.reduce((sum, item) => sum + item.amount, 0);
                          const share = category.amount / total;
                          return (
                            <li key={category.name}>
                              <div className="flex justify-between gap-2 text-sm">
                                <span>{category.name}</span>
                                <span className="font-medium">{formatRupiah(category.amount)}</span>
                              </div>
                              <div className="mt-1 flex items-center gap-2">
                                <div className="h-1.5 flex-1 rounded-full bg-[#E6E7F2]">
                                  <div className="h-full rounded-full bg-accent" style={{ width: `${share * 100}%` }} />
                                </div>
                                <span className="w-10 text-right text-xs text-[#6B6B6B]">{Math.round(share * 100)}%</span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                </div>
              </div>
            </section>
          )}

          {/* Kolom kanan: tugas dan persentase */}
          <div className="grid gap-4">
            <section className="rounded-3xl bg-accent p-5 text-white shadow-[0_12px_40px_rgba(27,44,193,0.35)]">
              <h2 className="text-sm font-medium text-white/80">Perlu ditindak</h2>
              <div className="mt-3 space-y-2">
                {can('admin_keuangan') && (
                  <TodoItem to="/admin/pembayaran" label="Verifikasi QRIS" value={data.todo.pendingPayments} note="Bukti bayar menunggu" />
                )}
                {can('admin_gudang') && (
                  <>
                    <TodoItem to="/admin/pesanan" label="Siap dikirim" value={data.todo.toShip} note="Pesanan sudah dibayar" />
                    <TodoItem to="/admin/stok" label="Stok menipis" value={data.todo.lowStock} note={`${data.todo.outOfStock} varian habis`} />
                  </>
                )}
                {can('super_admin') && (
                  <p className="text-sm text-white/80">Kelola akun di menu <Link to="/admin/pengguna" className="underline">Admin</Link> dan data toko di <Link to="/admin/pengaturan" className="underline">Pengaturan</Link>.</p>
                )}
                {can('cs') && (
                  <p className="text-sm text-white/80">Bantu pelanggan lewat menu <Link to="/admin/pelanggan" className="underline">Pelanggan</Link>, <Link to="/admin/pesanan" className="underline">Pesanan</Link> dan <Link to="/admin/retur" className="underline">Retur</Link>.</p>
                )}
              </div>
            </section>

            <section className={card}>
              <h2 className="text-sm font-medium text-[#6B6B6B]">Status pesanan</h2>
              <div className="mt-3 space-y-4">
                <Ring value={data.rates.completed} color={ACCENT} label="Selesai" note={`dari ${data.orders.total} pesanan`} />
                <Ring value={data.rates.cancelled} color="#DC2626" label="Dibatalkan" note={`${data.rates.cancelledCount} pesanan batal`} />
              </div>
            </section>
          </div>

          <VisitorSection className={`${card} lg:col-span-3`} />

          {/* Funnel pesanan */}
          <section className={card}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-medium text-[#6B6B6B]">Alur pesanan</h2>
                <p className="text-2xl font-semibold">{data.orders.total} pesanan</p>
                <Delta now={data.orders.total} before={data.orders.previous} label="periode lalu" />
              </div>
            </div>
            <div className="mt-4">
              <Funnel steps={data.funnel} />
              <div className="mt-2 flex gap-3 px-1 text-center text-xs text-[#6B6B6B]">
                {data.funnel.map((step) => <span key={step.key} className="flex-1">{FUNNEL_LABEL[step.key]}</span>)}
              </div>
            </div>
          </section>

          {/* Produk terlaris */}
          <section className={card}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-[#6B6B6B]">Produk terlaris</h2>
              {can('admin_gudang') && <Link to="/admin/stok" className="text-xs font-medium text-accent">Lihat stok →</Link>}
            </div>
            {data.topProducts.length === 0
              ? <p className="mt-4 text-sm text-[#6B6B6B]">Belum ada penjualan yang dibayar.</p>
              : (
                <ol className="mt-3 space-y-3">
                  {data.topProducts.map((product, index) => (
                    <li key={product.name} className="flex items-center gap-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{product.name}</span>
                        {product.amount !== undefined && <span className="block text-xs text-[#6B6B6B]">{formatRupiah(product.amount)}</span>}
                      </span>
                      <span className="text-sm font-semibold">{product.qty} pcs</span>
                    </li>
                  ))}
                </ol>
              )}
          </section>

          {/* Metode pembayaran */}
          {data.paymentMix && (
            <section className={card}>
              <h2 className="text-sm font-medium text-[#6B6B6B]">Metode pembayaran</h2>
              {(() => {
                const total = data.paymentMix.reduce((sum, item) => sum + item.count, 0);
                if (total === 0) return <p className="mt-4 text-sm text-[#6B6B6B]">Belum ada pesanan.</p>;
                return (
                  <>
                    <div className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full">
                      {data.paymentMix.map((item, index) => item.count > 0 && (
                        <div key={item.method} style={{ width: `${(item.count / total) * 100}%`, background: index === 0 ? ACCENT : ACCENT_LIGHT }} />
                      ))}
                    </div>
                    <ul className="mt-4 space-y-3">
                      {data.paymentMix.map((item, index) => (
                        <li key={item.method} className="flex items-center justify-between gap-2 text-sm">
                          <span className="flex items-center gap-2">
                            <span className="size-2.5 rounded-full" style={{ background: index === 0 ? ACCENT : ACCENT_LIGHT }} />
                            {item.method === 'qris' ? 'QRIS' : 'COD'}
                            <span className="text-[#6B6B6B]">{item.count} pesanan</span>
                          </span>
                          <span className="font-medium">{formatRupiah(item.amount)}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                );
              })()}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
