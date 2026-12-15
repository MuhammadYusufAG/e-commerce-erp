# E-commerce Fashion + ERP

Proyek Kerja Praktek Sistem Informasi: toko online fashion untuk pria dan wanita yang terhubung ke sistem ERP (stok, pengiriman, dan keuangan).

## Status

| Bagian | Kondisi |
|---|---|
| Backend: daftar, login, profil (JWT) | selesai |
| Backend: kategori, produk, varian | selesai |
| Backend: unggah foto produk | sudah dibuat, belum diuji |
| Backend: keranjang, alamat | selesai |
| Backend: pesanan (COD) | selesai |
| Backend: pengelolaan pesanan oleh admin | selesai |
| Backend: pembayaran QRIS | sudah dibuat, belum diuji |
| Backend: stok masuk/keluar dan stok menipis | selesai |
| Backend: laporan keuangan | selesai |
| Backend: retur, CRM, analitik, konten | belum |
| Frontend: beranda (rel baju, bagian beranda, peta, footer) | selesai, data masih contoh |
| Frontend: katalog dan login | selesai |
| Frontend: detail produk, keranjang, checkout, halaman admin | belum |

Rencana lengkap, ERD, dan daftar fitur ada di [PLAN.md](PLAN.md). Bagian struktur folder dan alamat endpoint di sana masih usulan awal; yang berlaku adalah kode dan README ini.

## Teknologi

- **Backend:** Node.js, Express 5, Zod, jsonwebtoken, bcryptjs
- **Database:** Supabase (PostgreSQL)
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, motion, font Poppins
- **Hosting dan CI:** Vercel (frontend dan backend), GitHub Actions

## Menjalankan backend

Butuh Node.js 22 atau lebih baru dan sebuah proyek Supabase.

### 1. Pasang library

```bash
cd backend
npm install
```

### 2. Buat tabel

Jalankan file di [backend/database](backend/database) pada **SQL Editor** Supabase, satu per satu sesuai urutan nomornya:

| File | Isi |
|---|---|
| `001-users-authentications.sql` | pengguna dan refresh token |
| `002-categories.sql` | kategori |
| `003-products.sql` | produk dan varian |
| `004-product-images.sql` | foto produk |
| `005-cart.sql` | keranjang |
| `006-address.sql` | alamat |
| `007-orders.sql` | pesanan, pembayaran, pengiriman, catatan stok, contoh ongkir |
| `008-create-order.sql` | fungsi `create_order` |
| `009-update-order-status.sql` | fungsi `update_order_status` |
| `010-stock-finance.sql` | catatan keuangan dan penyesuaian stok |

Di **Storage**, buat juga dua bucket:

- `products`, **publik**, untuk foto produk
- `payment-proofs`, **privat**, untuk bukti bayar

### 3. Buat `backend/.env`

```
HOST=localhost
PORT=3000

SUPABASE_URL=https://KODE_PROYEK.supabase.co
SUPABASE_SECRET_KEY=sb_secret_xxx

JWT_ACCESS_SECRET=teks-acak-panjang
JWT_REFRESH_SECRET=teks-acak-panjang-yang-berbeda

QRIS_STATIC="000201...teks QRIS statis toko"
```

`SUPABASE_URL` adalah alamat `https://`, bukan connection string `postgresql://`.

`QRIS_STATIC` adalah teks hasil pindaian gambar QRIS statis, ditulis satu baris di dalam tanda kutip.

Membuat teks acak untuk kunci JWT:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> File `.env` berisi rahasia dan tidak boleh di-commit.

### 4. Jalankan

```bash
npm run start:dev
```

Server berjalan di `http://localhost:3000`.

## API

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| POST | `/users` | daftar | `name`, `email`, `password`, `phone` (opsional) | – |
| GET | `/users` | profil sendiri | – | ya |
| PATCH | `/users` | ubah profil | `name`, `phone` | ya |
| PATCH | `/users/password` | ganti password | `oldPassword`, `newPassword` | ya |
| POST | `/authentications` | login | `email`, `password` | – |
| PUT | `/authentications` | perbarui access token | `refreshToken` | – |
| DELETE | `/authentications` | logout | `refreshToken` | ya |

### Kategori dan produk

"Admin" berarti token milik `super_admin` atau `admin_gudang`.

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/categories` | daftar kategori | – | – |
| POST | `/categories` | tambah kategori | `name` | admin |
| PATCH | `/categories/:id` | ubah kategori | `name`, `isActive` | admin |
| GET | `/products` | daftar produk | – | – |
| GET | `/products/:slug` | detail produk | – | – |
| POST | `/products` | tambah produk | `categoryId`, `name`, `description`, `price`, `gender`, `showOnRail` (opsional) | admin |
| PATCH | `/products/:id` | ubah produk | field produk, `isActive` | admin |
| POST | `/products/:id/variants` | tambah varian | `sku`, `size`, `color`, `stock`, `minStock` (opsional) | admin |
| POST | `/products/:id/images` | unggah foto | form-data: `image`, `color`, `view` | admin |

`gender`: `pria`, `wanita`, `unisex`. `view`: `depan`, `serong`, `belakang`. Foto PNG, JPG, atau WebP, maksimal 2 MB.

### Keranjang, alamat, dan pesanan

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/carts` | isi keranjang dan subtotal | – | ya |
| POST | `/carts` | tambah barang | `variantId`, `qty` | ya |
| PATCH | `/carts/:id` | ubah jumlah | `qty` | ya |
| DELETE | `/carts/:id` | hapus barang | – | ya |
| GET | `/addresses` | daftar alamat | – | ya |
| POST | `/addresses` | tambah alamat | `recipient`, `phone`, `street`, `city`, `province`, `postalCode`, `isDefault` (opsional) | ya |
| PATCH | `/addresses/:id` | ubah alamat | field alamat | ya |
| DELETE | `/addresses/:id` | hapus alamat | – | ya |
| GET | `/shipping-methods` | pilihan ongkir | – | – |
| POST | `/orders` | buat pesanan dari keranjang | `addressId`, `shippingMethodId`, `paymentMethod` (`cod` atau `qris`) | ya |
| GET | `/orders` | riwayat pesanan | – | ya |
| GET | `/orders/:id` | detail pesanan | – | ya |

Harga, ongkir, total, dan stok dihitung di server.

### Pembayaran QRIS

"Admin keuangan" berarti token milik `super_admin` atau `admin_keuangan`.

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/orders/:id/qris` | teks QRIS dengan nominal pesanan | – | ya |
| POST | `/orders/:id/payment-proof` | unggah bukti bayar | form-data: `image` | ya |
| GET | `/payments` | pembayaran yang perlu diperiksa | – | admin keuangan |
| PATCH | `/payments/:id` | terima atau tolak | `status` (`lunas` atau `ditolak`) | admin keuangan |

Pembayaran tidak terdeteksi otomatis, admin memeriksa mutasi lalu mengonfirmasi. Ini bukan integrasi resmi DANA.

### Kelola pesanan (admin)

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/orders` | semua pesanan | – | admin |
| PATCH | `/admin/orders/:id/status` | ubah status | `status`, `trackingNumber` (opsional) | admin |

Urutan status: `diproses` → `dikirim` → `selesai`. Pesanan `menunggu_pembayaran` atau `diproses` yang belum dibayar bisa `dibatalkan`, dan stoknya kembali. Pesanan COD menjadi lunas saat `selesai`.

### Stok (admin gudang)

"Admin gudang" berarti token milik `super_admin` atau `admin_gudang`.

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/stock/low` | varian yang stoknya menipis | – | admin gudang |
| GET | `/admin/stock/movements` | riwayat keluar-masuk stok | – | admin gudang |
| POST | `/admin/stock/movements` | tambah atau kurangi stok | `variantId`, `type` (`masuk` atau `keluar`), `qty`, `unitCost` (opsional), `note` (opsional) | admin gudang |

### Keuangan (admin keuangan)

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/finance/summary` | total pemasukan, pengeluaran, dan laba | query `from`, `to` (opsional, `YYYY-MM-DD`) | admin keuangan |
| GET | `/admin/finance/entries` | daftar catatan keuangan | query `from`, `to` (opsional) | admin keuangan |
| POST | `/admin/finance/entries` | catat pemasukan atau pengeluaran manual | `type` (`pemasukan` atau `pengeluaran`), `category`, `amount`, `note` (opsional), `entryDate` (opsional) | admin keuangan |

### Umum

Token dikirim lewat header `Authorization: Bearer <accessToken>`. Access token berlaku 15 menit, refresh token 7 hari.

Bentuk balasan:

```json
{ "status": "success", "message": "Login berhasil", "data": {} }
```

Aturan input: nama 3–50 karakter, email maksimal 100, password 8–50 karakter berisi huruf dan angka, telepon 10–15 angka.

## Struktur backend

```
backend/src/
  server.js          menyalakan server
  server/            aplikasi Express
  routes/            gabungan rute semua fitur
  services/<fitur>/  routes, controllers, repositories, validator
  middlewares/       auth, validasi, penanganan error
  security/          pembuatan dan pemeriksaan token
  exceptions/        jenis-jenis error
  utils/             koneksi Supabase dan bentuk balasan
```

## Menjalankan frontend

Jalankan backend dulu, lalu di terminal lain:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`. Saat pengembangan, permintaan ke `/api/...` diteruskan ke backend di `http://localhost:3000` (lihat [vite.config.js](frontend/vite.config.js)).

| Alamat | Halaman |
|---|---|
| `/` | beranda: rel baju, keunggulan, kategori, terlaris, promo, cara belanja, testimoni, FAQ, peta lokasi |
| `/katalog` | daftar produk |
| `/masuk` | login |
| `/admin` | panel admin (masih kerangka) |

Halaman lain masih bertuliskan "segera hadir".

### Rel baju di beranda

Pakaian digantung di tali melengkung. Saat disorot, pakaian berputar dari tampak serong ke depan; saat diklik, panel detail terbuka dengan pilihan warna dan tampak depan, serong, dan belakang.

Data pakaian ada di [pieces.js](frontend/src/components/rail/pieces.js). Fotonya disimpan di `frontend/public/rail/` dengan nama:

```
<pakaian>-<warna>-<depan|serong|belakang>.webp
```

Contoh: `tanktop-hitam-serong.webp`. Foto harus berlatar transparan. Pakaian yang belum punya foto memakai gambar sementara `.svg`. Setelah menambah foto, daftarkan namanya di `PHOTOS` di `pieces.js`.

Alamat toko, jam buka, dan telepon pada peta masih contoh, diubah di `STORE` dalam [HomeSections.jsx](frontend/src/components/home/HomeSections.jsx).

### Struktur frontend

```
frontend/src/
  App.jsx            daftar alamat halaman
  api/               pemanggilan backend
  auth/              status login
  layouts/           kerangka toko dan admin
  pages/store/       halaman toko
  components/rail/   rel baju di beranda
  components/home/   bagian-bagian beranda
  utils/             format rupiah
```

## Deploy dan CI

- Setiap pull request dan push ke `master` diperiksa GitHub Actions: `npm run lint` dan `npm run build` untuk backend dan frontend.
- Vercel membuat preview untuk setiap cabang dan memperbarui production saat `master` berubah.
- Di production, `/api/...` dari frontend diteruskan ke backend Vercel lewat [frontend/vercel.json](frontend/vercel.json).

Alur kerja: buat cabang baru dari `master`, commit, push, buat pull request, tunggu pengecekan lolos, lalu merge.
