import { BrowserRouter, Route, Routes } from 'react-router';
import AuthProvider from './auth/AuthProvider.jsx';
import StoreLayout from './layouts/StoreLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import Home from './pages/store/Home.jsx';
import ComingSoon from './pages/store/ComingSoon.jsx';
import Catalog from './pages/store/Catalog.jsx';
import Login from './pages/store/Login.jsx';
import Account from './pages/store/Account.jsx';
import ProductDetail from './pages/store/ProductDetail.jsx';
import Cart from './pages/store/Cart.jsx';
import Register from './pages/store/Register.jsx';
import Checkout from './pages/store/Checkout.jsx';
import OrderDetail from './pages/store/OrderDetail.jsx';
import Orders from './pages/store/Orders.jsx';
import {
  About, Faq, Contact, Terms, Privacy,
} from './pages/store/Info.jsx';
import AdminOrders from './pages/admin/Orders.jsx';
import AdminPayments from './pages/admin/Payments.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminStock from './pages/admin/Stock.jsx';
import AdminFinance from './pages/admin/Finance.jsx';
import AdminSettings from './pages/admin/Settings.jsx';
import AdminShipping from './pages/admin/Shipping.jsx';
import AdminReturns from './pages/admin/Returns.jsx';
import AdminCustomers from './pages/admin/Customers.jsx';
import AdminCategories from './pages/admin/Categories.jsx';
import AdminPromos from './pages/admin/Promos.jsx';
import AdminCrm from './pages/admin/Crm.jsx';
import AdminTestimonials from './pages/admin/Testimonials.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminProducts from './pages/admin/Products.jsx';
import AdminProductEditor from './pages/admin/ProductEditor.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route index element={<Home />} />
            <Route path="katalog" element={<Catalog />} />
            <Route path="produk/:slug" element={<ProductDetail/>} />
            <Route path="keranjang" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="pesanan" element={<Orders />} />
            <Route path="pesanan/:id" element={<OrderDetail />} />
            <Route path="masuk" element={<Login />} />
            <Route path="akun" element={<Account />} />
            <Route path="daftar" element={<Register />} />
            <Route path="tentang" element={<About />} />
            <Route path="faq" element={<Faq />} />
            <Route path="kontak" element={<Contact />} />
            <Route path="syarat" element={<Terms />} />
            <Route path="privasi" element={<Privacy />} />
            <Route path="*" element={<ComingSoon title="Halaman tidak ditemukan" />} />
          </Route>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="stok" element={<AdminStock />} />
            <Route path="produk" element={<AdminProducts />} />
            <Route path="produk/:id" element={<AdminProductEditor />} />
            <Route path="pesanan" element={<AdminOrders />} />
            <Route path="pembayaran" element={<AdminPayments />} />
            <Route path="keuangan" element={<AdminFinance />} />
            <Route path="pengaturan" element={<AdminSettings />} />
            <Route path="pengiriman" element={<AdminShipping />} />
            <Route path="retur" element={<AdminReturns />} />
            <Route path="pelanggan" element={<AdminCustomers />} />
            <Route path="kategori" element={<AdminCategories />} />
            <Route path="promo" element={<AdminPromos />} />
            <Route path="crm" element={<AdminCrm />} />
            <Route path="testimoni" element={<AdminTestimonials />} />
            <Route path="pengguna" element={<AdminUsers />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
