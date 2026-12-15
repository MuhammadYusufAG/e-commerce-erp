import { Link } from 'react-router';
import { PIECES } from '../rail/pieces.js';
import { formatRupiah } from '../../utils/format.js';

// Data sementara; nanti diganti data dari database (categories, products, promos, testimonials, faqs)
const FEATURES = [
  { title: 'Bayar COD atau QRIS', text: 'Bayar di tempat atau scan QRIS.', icon: 'M3 7h18v10H3zM3 11h18M7 15h3' },
  { title: 'Ukuran S sampai XL', text: 'Panduan ukuran di tiap produk.', icon: 'M4 8l4-4 4 4M8 4v16M14 12h6M14 16h6M14 8h6' },
  { title: 'Bisa tukar ukuran', text: 'Tukar dalam 7 hari bila tidak pas.', icon: 'M4 9h13l-3-3M20 15H7l3 3' },
  { title: 'Katun pilihan', text: 'Adem dan nyaman dipakai harian.', icon: 'M12 3c4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2-6 6-10z' },
];

const CATEGORY_PIECES = ['kaos', 'tanktop', 'hoodie', 'kemeja'];

const BEST_SELLERS = ['kaos', 'tanktop', 'oversize', 'jaket'];

const STEPS = [
  { title: 'Pilih pakaian', text: 'Tentukan warna dan ukuran, lalu masukkan ke keranjang.' },
  { title: 'Bayar', text: 'Pilih COD, atau scan QRIS lalu unggah bukti bayar.' },
  { title: 'Barang dikirim', text: 'Pesanan dikemas dan dikirim; status bisa dilacak.' },
];

const TESTIMONIALS = [
  { name: 'Rina', city: 'Bandung', text: 'Bahannya adem, jahitannya rapi. Ukuran M pas di badan.' },
  { name: 'Dimas', city: 'Jakarta', text: 'Pesan pagi, sore sudah dikemas. Bayar COD jadi tenang.' },
  { name: 'Salsa', city: 'Surabaya', text: 'Warnanya sama seperti di foto. Mau beli warna lain lagi.' },
];

const FAQS = [
  { q: 'Bagaimana cara bayar dengan QRIS?', a: 'Setelah checkout, scan QRIS yang muncul, bayar sesuai nominal, lalu unggah bukti bayar. Admin akan mengonfirmasi pesanan Anda.' },
  { q: 'Apakah bisa bayar di tempat (COD)?', a: 'Bisa. Pilih COD saat checkout dan bayar ke kurir ketika barang sampai.' },
  { q: 'Kalau ukurannya tidak pas?', a: 'Ajukan penukaran dari halaman Riwayat Pesanan paling lambat 7 hari setelah barang diterima.' },
  { q: 'Berapa lama pengiriman?', a: 'Pesanan dikemas di hari yang sama atau besoknya. Lama pengiriman tergantung kota tujuan.' },
];

// Lokasi toko (contoh); ganti dengan alamat asli. Nanti bisa diambil dari site_settings
const STORE = {
  address: 'Jl. Contoh No. 1, Jakarta Pusat, DKI Jakarta 10110',
  mapQuery: 'Monumen Nasional, Jakarta',
  hours: 'Senin–Sabtu, 09.00–17.00',
  phone: '0882-1086-1851',
};

const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(STORE.mapQuery)}&z=15&output=embed`;
const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.mapQuery)}`;

const byId = (id) => PIECES.find((piece) => piece.id === id);

function SectionHeader({ eyebrow, title, link }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="text-xs tracking-[0.25em] text-[#6B6B6B] uppercase">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">{title}</h2>
      </div>
      {link && (
        <Link to="/katalog" className="shrink-0 text-sm font-medium transition-colors hover:text-accent">
          {link} →
        </Link>
      )}
    </div>
  );
}

export default function HomeSections() {
  return (
    <div className="mt-10 space-y-16 sm:mt-14 sm:space-y-20">
      {/* Keunggulan toko */}
      <section aria-label="Keunggulan toko" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="flex items-start gap-3 rounded-2xl bg-white p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={feature.icon} />
              </svg>
            </span>
            <div>
              <h3 className="text-sm font-semibold">{feature.title}</h3>
              <p className="mt-0.5 text-xs text-[#6B6B6B]">{feature.text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Belanja per kategori */}
      <section>
        <SectionHeader eyebrow="Kategori" title="Belanja sesuai gaya" link="Semua kategori" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {CATEGORY_PIECES.map(byId).map((piece) => (
            <Link
              key={piece.id}
              to="/katalog"
              className="group relative overflow-hidden rounded-3xl bg-[linear-gradient(#f7f3ec,#ece5d8)] p-4"
            >
              <img
                src={piece.colors[0].images.depan}
                alt=""
                loading="lazy"
                decoding="async"
                className="mx-auto aspect-[4/5] w-4/5 object-contain transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105"
              />
              <div className="mt-2 flex items-center justify-between">
                <h3 className="font-semibold">{piece.category}</h3>
                <span className="text-sm text-[#6B6B6B] transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Produk terlaris */}
      <section>
        <SectionHeader eyebrow="Terlaris" title="Paling banyak dibeli" link="Lihat katalog" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {BEST_SELLERS.map(byId).map((piece, index) => (
            <Link key={piece.id} to="/katalog" className="group block rounded-3xl bg-white p-3 transition-shadow hover:shadow-lg">
              <div className="relative overflow-hidden rounded-2xl bg-[#F2F1EC]">
                {index === 0 && (
                  <span className="absolute top-3 left-3 rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold text-white">
                    Terlaris
                  </span>
                )}
                <img
                  src={piece.colors[0].images.depan}
                  alt={piece.name}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-3 text-sm font-medium">{piece.name}</h3>
              {/* flex-wrap: di HP yang sempit, bulatan warna turun ke bawah harga, tidak keluar dari kartu */}
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <p className="font-semibold text-accent">{formatRupiah(piece.price)}</p>
                <div role="img" className="flex shrink-0 -space-x-1" aria-label={`${piece.colors.length} warna`}>
                  {piece.colors.slice(0, 4).map((color) => (
                    <span key={color.key} className="size-3.5 rounded-full border border-white ring-1 ring-[#EDEDED]" style={{ background: color.hex }} />
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Banner promo */}
      <section className="relative overflow-hidden rounded-3xl bg-accent px-6 py-10 text-white sm:px-12 sm:py-14">
        <div aria-hidden="true" className="absolute -top-16 -right-10 size-64 rounded-full bg-white/10" />
        <div aria-hidden="true" className="absolute -bottom-24 right-40 size-56 rounded-full bg-white/5" />
        <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-xs tracking-[0.25em] text-white/70 uppercase">Promo minggu ini</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Diskon 20% semua kaos polos</h2>
            <p className="mt-2 max-w-md text-sm text-white/80">Pilih dari 6 warna. Berlaku sampai stok promo habis.</p>
          </div>
          <Link to="/katalog" className="justify-self-start rounded-full bg-white px-6 py-3 text-sm font-semibold text-accent transition-transform hover:scale-105 md:justify-self-end">
            Belanja sekarang
          </Link>
        </div>
      </section>

      {/* Cara belanja */}
      <section>
        <SectionHeader eyebrow="Cara belanja" title="Tiga langkah, selesai" />
        <ol className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-3xl bg-white p-6">
              <span className="grid size-9 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                {index + 1}
              </span>
              <h3 className="mt-4 font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-[#6B6B6B]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Testimoni */}
      <section>
        <SectionHeader eyebrow="Testimoni" title="Kata mereka" />
        <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure key={item.name} className="rounded-3xl bg-white p-6">
              <p className="text-accent" aria-label="5 dari 5 bintang">★★★★★</p>
              <blockquote className="mt-3 text-sm leading-relaxed">“{item.text}”</blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold">{item.name}</span>
                <span className="text-[#6B6B6B]"> · {item.city}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ singkat */}
      <section className="grid gap-6 md:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#6B6B6B] uppercase">FAQ</p>
          <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Pertanyaan yang sering ditanyakan</h2>
          <p className="mt-2 text-sm text-[#6B6B6B]">Belum terjawab? Hubungi kami lewat halaman Kontak.</p>
        </div>
        <div className="space-y-2">
          {FAQS.map((faq) => (
            <details key={faq.q} className="group rounded-2xl bg-white px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                {faq.q}
                <span aria-hidden="true" className="text-lg text-[#6B6B6B] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm text-[#6B6B6B]">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Lokasi toko */}
      <section>
        <SectionHeader eyebrow="Lokasi" title="Kunjungi toko kami" />
        <div className="grid overflow-hidden rounded-3xl bg-white md:grid-cols-[1.6fr_1fr]">
          <iframe
            title="Peta lokasi Toko Fashion"
            src={mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-72 w-full border-0 md:h-full md:min-h-96"
          />
          <div className="flex flex-col gap-5 p-6 sm:p-8">
            <div>
              <h3 className="text-sm font-semibold">Alamat</h3>
              <p className="mt-1 text-sm text-[#6B6B6B]">{STORE.address}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold">Jam buka</h3>
              <p className="mt-1 text-sm text-[#6B6B6B]">{STORE.hours}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold">Telepon / WhatsApp</h3>
              <p className="mt-1 text-sm text-[#6B6B6B]">{STORE.phone}</p>
            </div>
            <a
              href={mapLinkUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-auto self-start rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105"
            >
              Buka di Google Maps ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
