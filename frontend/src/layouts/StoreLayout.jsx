import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import StoreNavbar from '../components/StoreNavbar.jsx';
import StoreFooter from '../components/StoreFooter.jsx';
import { useAuth } from '../auth/auth-context.js';
import usePageViews from '../utils/use-page-views.js';

export default function StoreLayout() {
  const { pathname } = useLocation();
  usePageViews(pathname, useAuth());

  // pindah halaman selalu mulai dari atas, misalnya saat mengeklik link di footer
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    // min-h-dvh + flex-1: kalau isi halaman pendek, main melebar sehingga footer tetap di bawah layar
    <div className="flex min-h-dvh flex-col">
      <StoreNavbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6">
        {/* isi halaman tampil di sini */}
        <Outlet />
      </main>
      <StoreFooter />
    </div>
  );
}
