import { BrowserRouter, Route, Routes } from 'react-router';
import StoreLayout from './layouts/StoreLayout.jsx';
import Home from './pages/store/Home.jsx';
import ComingSoon from './pages/store/ComingSoon.jsx';
import Catalog from './pages/store/Catalog.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="katalog" element={<Catalog />} />
          <Route path="produk/:slug" element={<ComingSoon title="Detail produk" />} />
          <Route path="keranjang" element={<ComingSoon title="Keranjang" />} />
          <Route path="masuk" element={<ComingSoon title="Masuk" />} />
          <Route path="*" element={<ComingSoon title="Halaman tidak ditemukan" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
