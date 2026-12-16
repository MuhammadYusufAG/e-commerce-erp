import { useEffect, useRef } from 'react';
import { api } from '../api/client.js';

const KEY = 'visitorId';
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

// id acak per browser, bukan data pribadi
const visitorId = () => {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
};

// Mencatat halaman toko yang dibuka. Admin tidak ikut dihitung supaya angkanya tidak membengkak.
export default function usePageViews(pathname, { isLoading, user }) {
  const lastPath = useRef('');
  const isStaff = Boolean(user) && user.role !== 'pelanggan';

  useEffect(() => {
    if (isLoading || isStaff || lastPath.current === pathname) return;
    lastPath.current = pathname;
    try {
      api('/page-views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // nomor pesanan di alamat diganti :id
        body: JSON.stringify({ visitorId: visitorId(), path: pathname.replace(UUID, ':id') }),
      }).catch(() => {});
    } catch {
      // penyimpanan browser diblokir: tidak dicatat, toko tetap jalan
    }
  }, [pathname, isLoading, isStaff]);
}
