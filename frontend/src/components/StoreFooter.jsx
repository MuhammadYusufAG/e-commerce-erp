import { Link } from 'react-router';

const LINKS = [
  { title: 'Belanja', items: [['Katalog', '/katalog'], ['Keranjang', '/keranjang'], ['Masuk', '/masuk']] },
  { title: 'Bantuan', items: [['FAQ', '/faq'], ['Kontak', '/kontak'], ['Lacak pesanan', '/pesanan']] },
  { title: 'Toko', items: [['Tentang kami', '/tentang'], ['Syarat & ketentuan', '/syarat'], ['Kebijakan privasi', '/privasi']] },
];

export default function StoreFooter() {
  return (
    <footer className="mt-20 border-t border-[#EDEDED] bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="text-lg font-semibold text-accent">Toko Fashion</p>
          <p className="mt-2 max-w-xs text-sm text-[#6B6B6B]">Pakaian katun sehari-hari yang pas di badan. Bayar COD atau QRIS.</p>
        </div>
        {LINKS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-semibold">{group.title}</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#6B6B6B]">
              {group.items.map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-[#171717]">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="border-t border-[#EDEDED] py-5 text-center text-xs text-[#6B6B6B]">
        © {new Date().getFullYear()} Toko Fashion
      </p>
    </footer>
  );
}
