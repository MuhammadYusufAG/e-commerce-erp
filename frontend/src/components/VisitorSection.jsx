import { useEffect, useState } from 'react';
import { useAuth } from '../auth/auth-context.js';

const shortDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
const number = (value) => value.toLocaleString('id-ID');

const PAGE_NAMES = {
  '/': 'Beranda',
  '/katalog': 'Katalog',
  '/keranjang': 'Keranjang',
  '/checkout': 'Checkout',
  '/pesanan': 'Riwayat pesanan',
  '/pesanan/:id': 'Detail pesanan',
  '/masuk': 'Masuk',
  '/daftar': 'Daftar',
  '/akun': 'Akun',
};
const pageName = (path) => {
  if (path.startsWith('/produk/')) return `Produk: ${path.slice(8).replaceAll('-', ' ')}`;
  return PAGE_NAMES[path] ?? path;
};

// Grafik batang pengunjung per hari, satu seri
function VisitorChart({ daily }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...daily.map((day) => day.visitors));
  const active = hover === null ? null : daily[hover];

  return (
    <div>
      <p className="h-5 text-xs text-[#6B6B6B]" aria-hidden="true">
        {active
          ? `${shortDate(active.date)}: ${number(active.visitors)} pengunjung, ${number(active.views)} halaman dibuka`
          : `Tertinggi ${number(max)} pengunjung sehari`}
      </p>
      <div className="mt-2 flex h-32 items-stretch gap-0.5 border-b border-[#E6E7F2]" aria-hidden="true" onPointerLeave={() => setHover(null)}>
        {daily.map((day, index) => (
          <div key={day.date} className="flex flex-1 items-end" onPointerEnter={() => setHover(index)} onPointerDown={() => setHover(index)}>
            <div
              className={`w-full rounded-t-[4px] bg-accent ${hover === null || hover === index ? '' : 'opacity-40'}`}
              style={{ height: day.visitors ? `${Math.max((day.visitors / max) * 100, 4)}%` : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-[#6B6B6B]" aria-hidden="true">
        <span>{shortDate(daily[0].date)}</span>
        <span>{shortDate(daily.at(-1).date)}</span>
      </div>

      <table className="sr-only">
        <caption>Pengunjung harian</caption>
        <thead><tr><th>Tanggal</th><th>Pengunjung</th><th>Halaman dibuka</th></tr></thead>
        <tbody>
          {daily.map((day) => (
            <tr key={day.date}><td>{day.date}</td><td>{day.visitors}</td><td>{day.views}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function VisitorSection({ className }) {
  const { authApi } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let ignore = false;
    authApi('/admin/analytics/visitors')
      .then((data) => {
        if (!ignore) setStats(data.visitors);
      })
      // hanya tambahan: kalau gagal dimuat, dashboard lain tetap tampil
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [authApi]);

  if (!stats) return null;

  return (
    <section className={className} aria-labelledby="judul-pengunjung">
      <div className="grid gap-5 md:grid-cols-[1fr_260px]">
        <div>
          <h2 id="judul-pengunjung" className="text-sm font-medium text-[#6B6B6B]">Pengunjung toko, 30 hari terakhir</h2>
          <p className="text-3xl font-semibold">{number(stats.visitors)}</p>
          <p className="mb-3 text-xs text-[#6B6B6B]">
            {number(stats.views)} halaman dibuka · periode sebelumnya {number(stats.previousVisitors)} pengunjung
          </p>
          <VisitorChart daily={stats.daily} />
        </div>
        <div>
          <h3 className="text-sm font-medium">Halaman paling sering dibuka</h3>
          {stats.pages.length === 0
            ? <p className="mt-2 text-xs text-[#6B6B6B]">Belum ada kunjungan.</p>
            : (
              <ol className="mt-2 space-y-2 text-sm">
                {stats.pages.map((page) => (
                  <li key={page.path} className="flex justify-between gap-3">
                    <span className="min-w-0 truncate first-letter:uppercase">{pageName(page.path)}</span>
                    <span className="font-semibold">{number(page.views)}</span>
                  </li>
                ))}
              </ol>
            )}
        </div>
      </div>
    </section>
  );
}
