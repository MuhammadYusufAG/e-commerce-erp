import { Outlet } from 'react-router';
import StoreNavbar from '../components/StoreNavbar.jsx';

export default function StoreLayout() {
  return (
    <>
      <StoreNavbar />
      <main className="mx-auto max-w-6xl px-5 py-6">
        {/* isi halaman tampil di sini */}
        <Outlet />
      </main>
    </>
  );
}
