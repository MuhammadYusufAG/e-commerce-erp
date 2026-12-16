import { Link, Navigate, NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth/auth-context.js';
import { AdminSkeleton } from '../components/Skeleton.jsx';

// roles = peran yang boleh membuka menu itu, sama dengan pembatasan di backend
const LINKS = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/pelanggan', label: 'Pelanggan', roles: ['cs'] },
  { to: '/admin/crm', label: 'CRM', roles: ['cs'] },
  { to: '/admin/testimoni', label: 'Testimoni', roles: ['cs'] },
  { to: '/admin/pesanan', label: 'Pesanan', roles: ['admin_gudang', 'cs'] },
  { to: '/admin/retur', label: 'Retur', roles: ['admin_gudang', 'admin_keuangan', 'cs'] },
  { to: '/admin/pembayaran', label: 'Pembayaran', roles: ['admin_keuangan'] },
  { to: '/admin/keuangan', label: 'Keuangan', roles: ['admin_keuangan'] },
  { to: '/admin/pengiriman', label: 'Pengiriman', roles: ['admin_gudang'] },
  { to: '/admin/stok', label: 'Stok', roles: ['admin_gudang'] },
  { to: '/admin/produk', label: 'Produk', roles: ['admin_gudang'] },
  { to: '/admin/kategori', label: 'Kategori', roles: ['admin_gudang'] },
  { to: '/admin/promo', label: 'Promo', roles: ['admin_gudang'] },
  { to: '/admin/pengguna', label: 'Admin', roles: ['super_admin'] },
  { to: '/admin/pengaturan', label: 'Pengaturan', roles: ['super_admin'] },
];

const linkClass = ({ isActive }) => `block rounded-xl px-4 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-accent text-white shadow-[0_6px_20px_rgba(27,44,193,0.3)]' : 'hover:bg-white/80'}`;

export default function AdminLayout() {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) return <AdminSkeleton />;
  if (!user) return <Navigate to="/masuk" replace />;
  if (user.role === 'pelanggan') return <Navigate to="/" replace />;

  return (
    // Latar biru lembut dengan dua cahaya buram, supaya kartu kaca di atasnya terlihat seperti referensi
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(135deg,#EEF0FB_0%,#F6F6FA_50%,#EAEDFB_100%)] md:flex">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-0 size-96 rounded-full bg-accent/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/3 size-80 rounded-full bg-[#7480EC]/20 blur-3xl" />
      <aside className="relative z-10 border-white/70 bg-white/60 p-4 backdrop-blur-xl md:m-3 md:w-56 md:rounded-3xl md:border">

        <p className="text-lg font-bold text-accent">Admin Toko</p>
        <nav className="mt-4 flex flex-wrap gap-1 md:flex-col">
          {LINKS.filter((link) => !link.roles || link.roles.includes(user.role)).map((link) => (
            // Dashboard hanya aktif di /admin persis; menu lain tetap aktif di halaman turunannya (contoh /admin/produk/baru)
            <NavLink key={link.to} to={link.to} end={link.to === '/admin'} className={linkClass}>{link.label}</NavLink>
          ))}
        </nav>
        <p className="mt-6 text-xs text-neutral-500">{user.name} · {user.role.replace('_', ' ')}</p>
        <div className="flex gap-4">
          <Link to="/akun" className="text-sm font-medium text-[#6B6B6B] hover:text-accent">Akun</Link>
          <Link to="/" className="text-sm font-medium text-[#6B6B6B] hover:text-accent">Lihat toko</Link>
          <button type="button" onClick={logout} className="text-sm font-medium text-accent">Keluar</button>
        </div>
      </aside>
      <main className="relative z-10 min-w-0 flex-1 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}
