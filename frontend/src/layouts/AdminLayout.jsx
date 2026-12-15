import { Link, Navigate, NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth/auth-context.js';

// roles = peran yang boleh membuka menu itu, sama dengan pembatasan di backend
const LINKS = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/pesanan', label: 'Pesanan', roles: ['super_admin', 'admin_gudang'] },
  { to: '/admin/pembayaran', label: 'Pembayaran', roles: ['super_admin', 'admin_keuangan'] },
  { to: '/admin/stok', label: 'Stok', roles: ['super_admin', 'admin_gudang'] },
  { to: '/admin/produk', label: 'Produk', roles: ['super_admin', 'admin_gudang'] },
  { to: '/admin/pengguna', label: 'Pengguna', roles: ['super_admin'] },
];

const linkClass = ({ isActive }) => `block rounded-xl px-4 py-2 text-sm font-medium ${isActive ? 'bg-accent text-white' : 'hover:bg-accent-soft'}`;

export default function AdminLayout() {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) return <p className="p-6">Memuat...</p>;
  if (!user) return <Navigate to="/masuk" replace />;
  if (user.role === 'pelanggan') return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-[#F3F3F3] md:flex">
      <aside className="bg-white p-4 md:w-56">
        <p className="text-lg font-bold text-accent">Admin Toko</p>
        <nav className="mt-4 flex flex-wrap gap-1 md:flex-col">
          {LINKS.filter((link) => !link.roles || link.roles.includes(user.role)).map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass}>{link.label}</NavLink>
          ))}
        </nav>
        <p className="mt-6 text-xs text-neutral-500">{user.name} · {user.role.replace('_', ' ')}</p>
        <div className="flex gap-4">
          <Link to="/" className="text-sm font-medium text-[#6B6B6B] hover:text-accent">Lihat toko</Link>
          <button type="button" onClick={logout} className="text-sm font-medium text-accent">Keluar</button>
        </div>
      </aside>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
