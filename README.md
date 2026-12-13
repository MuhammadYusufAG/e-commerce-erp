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
| Backend: pembayaran QRIS, pengelolaan pesanan oleh admin, ERP | belum |
| Frontend | belum |

Rencana lengkap, ERD, dan daftar fitur ada di [PLAN.md](PLAN.md). Bagian struktur folder dan alamat endpoint di sana masih usulan awal; yang berlaku adalah kode dan README ini.

## Teknologi

- **Backend:** Node.js, Express 5, Zod, jsonwebtoken, bcryptjs
- **Database:** Supabase (PostgreSQL)
- **Frontend (rencana):** React, Vite, Tailwind CSS, motion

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

Untuk unggah foto, buat juga bucket publik bernama `products` di **Storage**.

### 3. Buat `backend/.env`

```
HOST=localhost
PORT=3000

SUPABASE_URL=https://KODE_PROYEK.supabase.co
SUPABASE_SECRET_KEY=sb_secret_xxx

JWT_ACCESS_SECRET=teks-acak-panjang
JWT_REFRESH_SECRET=teks-acak-panjang-yang-berbeda
```

`SUPABASE_URL` adalah alamat `https://`, bukan connection string `postgresql://`.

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

Harga, ongkir, total, dan stok dihitung di server. Pembayaran QRIS belum dibuat.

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
