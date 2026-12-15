import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { useAuth } from '../auth/auth-context.js';

const LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/katalog', label: 'Katalog' },
  { to: '/keranjang', label: 'Keranjang' },
];

// Sudah login: Pesanan dan Akun. Belum login: Masuk. Halaman /masuk menampilkan akun kalau sudah login.
// Akun admin mendapat link tambahan ke halaman admin.
const userLinks = (user) => {
  if (!user) return [{ to: '/masuk', label: 'Masuk' }];
  const links = [{ to: '/pesanan', label: 'Pesanan' }, { to: '/masuk', label: 'Akun' }];
  return user.role === 'pelanggan' ? links : [...links, { to: '/admin', label: 'Admin' }];
};

const linkClass = ({ isActive }) => `block rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-accent text-white' : 'hover:bg-accent-soft'}`;

// Safari dan Firefox belum mendukung filter SVG pada latar
const isChromium = /Chrome/.test(navigator.userAgent);

export default function StoreNavbar() {
  // menu untuk layar HP
  const [isOpen, setIsOpen] = useState(false);
  const { user, isLoading } = useAuth();
  // Selama sesi dipulihkan, tombol masuk/akun belum ditampilkan supaya tidak berkedip
  const links = isLoading ? LINKS : [...LINKS, ...userLinks(user)];

  return (
    <header className="sticky top-0 z-10 p-3">
      {/* filter yang membengkokkan latar di belakang kaca */}
      <svg aria-hidden="true" className="absolute h-0 w-0">
        <filter id="liquid" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed="4" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="40" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <nav className={`liquid-glass ${isChromium ? 'liquid-glass-refract' : ''} mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-3 sm:rounded-full ${isOpen ? 'rounded-3xl' : 'rounded-full'}`}>
        <Link to="/" onClick={() => setIsOpen(false)} className="text-lg font-bold text-accent">Toko Fashion</Link>
        <button
          type="button"
          className="rounded-full px-3 py-2 text-sm font-medium hover:bg-accent-soft sm:hidden"
          aria-expanded={isOpen}
          aria-controls="menu-toko"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? 'Tutup' : 'Menu'}
        </button>
        <ul id="menu-toko" className={`w-full flex-col gap-1 sm:flex sm:w-auto sm:flex-row ${isOpen ? 'flex' : 'hidden'}`}>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} onClick={() => setIsOpen(false)} className={linkClass}>{link.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
