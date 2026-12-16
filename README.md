# E-commerce Fashion + ERP

Proyek Kerja Praktek Sistem Informasi: toko online fashion untuk pria dan wanita yang terhubung ke sistem ERP (stok, pengiriman, dan keuangan).

## Versi online

- Toko dan panel admin: <https://e-commerce-erp-lc2p.vercel.app>
- Server API: <https://e-commerce-erp-orpin.vercel.app>

Versi online dan komputer pengembang memakai database yang sama. Akun, produk, dan pesanan uji ikut terlihat di toko online.

## Status

| Bagian | Kondisi |
|---|---|
| Toko: beranda, katalog, detail produk | selesai |
| Toko: daftar, login, keranjang, checkout (COD dan QRIS), riwayat pesanan | selesai |
| Akun: ubah profil dan ganti password | selesai |
| Toko: Tentang, FAQ, Kontak, Syarat, Privasi | selesai, teks masih draf |
| Admin: dashboard, pesanan, pembayaran, stok, produk, keuangan | selesai |
| Admin: akun admin dan pengaturan toko | selesai, pengaturan butuh `011-site-settings.sql` |
| Admin: pengiriman dan ongkir | selesai |
| Admin: pelanggan (untuk cs) | selesai |
| Admin: kategori | selesai |
| Retur dan penukaran | selesai, butuh `012-returns.sql` |
| Testimoni pembeli | selesai, butuh `013-testimonials.sql` |
| Promo diskon | selesai, butuh `014-promos.sql` |
| Analitik pengunjung | selesai, butuh `015-page-views.sql` |
| CRM (calon pelanggan dan riwayat kontak) | selesai, butuh `016-crm.sql` |
| OCR bukti bayar (petunjuk untuk admin) | selesai, butuh `017-payment-review.sql` |
| Blog | belum |

Rencana lengkap, ERD, dan daftar fitur ada di [PLAN.md](PLAN.md). Bagian struktur folder dan alamat endpoint di sana masih usulan awal; yang berlaku adalah kode dan README ini.

## Teknologi

- **Backend:** Node.js, Express 5, Zod, jsonwebtoken, bcryptjs, multer
- **Database dan file:** Supabase (PostgreSQL dan Storage)
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, axios, motion, qrcode, font Poppins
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
| `011-site-settings.sql` | pengaturan toko |
| `012-returns.sql` | retur dan tukar, bucket privat `return-photos` |
| `013-testimonials.sql` | testimoni pembeli |
| `014-promos.sql` | promo, harga setelah diskon, `create_order` baru |
| `015-page-views.sql` | catatan kunjungan dan ringkasannya |
| `016-crm.sql` | calon pelanggan dan riwayat kontak |
| `017-payment-review.sql` | alasan penolakan dan penanda bukti bayar yang dipakai ulang |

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

### Data contoh

```bash
node scripts/seed-rail.js
node scripts/seed-uji.js
```

- `seed-rail.js` mengisi kategori, produk, varian, dan foto yang tampil di gantungan beranda.
- `seed-uji.js` membuat "Kaos Uji Coba" seharga Rp 1.000 dan ongkir gratis untuk mencoba checkout dan QRIS. Sembunyikan produknya dan nonaktifkan ongkirnya sebelum toko dipakai sungguhan.

### Akun uji coba (hanya untuk pengembangan)

```bash
node scripts/seed-akun-uji.js
```

Membuat akun `super@uji.test`, `keuangan@uji.test`, `gudang@uji.test`, `cs@uji.test`, dan `pelanggan@uji.test`. Sebelum menjalankannya, isi `AKUN_UJI_PASSWORD` di `backend/.env` (minimal 8 karakter, berisi huruf dan angka). Jangan menulis password ini di file yang masuk Git: repo ini publik dan akunnya berlaku di toko online juga. Menjalankan script ini lagi akan mengembalikan peran, status aktif, dan password akun uji. **Nonaktifkan akun-akun ini sebelum toko dipakai sungguhan.**

## API

Bagian ini adalah kontrak API yang berlaku. Di frontend saat pengembangan, semua alamat diawali `/api`.

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| POST | `/users` | daftar | `name`, `email`, `password`, `phone` (opsional) | – |
| GET | `/users` | profil sendiri | – | ya |
| PATCH | `/users` | ubah profil | `name`, `phone` (kosong berarti dihapus) | ya |
| PATCH | `/users/password` | ganti password | `oldPassword`, `newPassword` | ya |
| POST | `/authentications` | login | `email`, `password` | – |
| PUT | `/authentications` | perbarui access token | `refreshToken` | – |
| DELETE | `/authentications` | logout | `refreshToken` | ya |

### Kategori dan produk

"Admin" berarti token milik `admin_gudang`.

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/categories` | daftar kategori | – | – |
| GET | `/admin/categories` | semua kategori beserta jumlah produknya | – | admin |
| POST | `/categories` | tambah kategori | `name` | admin |
| PATCH | `/categories/:id` | ubah kategori | `name`, `isActive` | admin |
| GET | `/products` | daftar produk | – | – |
| GET | `/products/:slug` | detail produk | – | – |
| POST | `/products` | tambah produk | `categoryId`, `name`, `description`, `price`, `gender`, `showOnRail` (opsional), `isActive` (opsional) | admin |
| PATCH | `/products/:id` | ubah produk | field produk, `isActive` | admin |
| POST | `/products/:id/variants` | tambah varian | `sku`, `size`, `color`, `stock`, `minStock` (opsional) | admin |
| POST | `/products/:id/images` | unggah foto | form-data: `image`, `color`, `view` | admin |
| DELETE | `/products/:id/images/:imageId` | hapus foto | – | admin |
| DELETE | `/products/:id` | hapus produk yang belum pernah dipesan | – | admin |
| GET | `/admin/products` | semua produk, termasuk yang disembunyikan | – | admin |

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

"Admin keuangan" berarti token milik `admin_keuangan`.

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/orders/:id/qris` | teks QRIS dengan nominal pesanan | – | ya |
| POST | `/orders/:id/payment-proof` | unggah bukti bayar | form-data: `image` | ya |
| GET | `/payments` | pembayaran yang perlu diperiksa | – | admin keuangan |
| PATCH | `/payments/:id` | terima atau tolak | `status`; `reason` wajib untuk `ditolak`; `transactionRef` opsional untuk `lunas` | admin keuangan |

Pembayaran tidak terdeteksi otomatis, admin memeriksa mutasi lalu mengonfirmasi. Ini bukan integrasi resmi DANA.

### Kelola pesanan (admin)

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/orders` | semua pesanan | – | admin, cs |
| PATCH | `/admin/orders/:id/status` | ubah status | `status`, `trackingNumber` (opsional) | admin |

Urutan status: `diproses` → `dikirim` → `selesai`. Pesanan `menunggu_pembayaran` atau `diproses` yang belum dibayar bisa `dibatalkan`, dan stoknya kembali. Pesanan COD menjadi lunas saat `selesai`.

### Stok (admin gudang)

"Admin gudang" berarti token milik `admin_gudang`.

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/stock` | semua varian dan stoknya | – | admin gudang |
| GET | `/admin/stock/low` | varian yang stoknya menipis | – | admin gudang |
| GET | `/admin/stock/movements` | riwayat keluar-masuk stok | – | admin gudang |
| POST | `/admin/stock/movements` | tambah atau kurangi stok | `variantId`, `type` (`masuk` atau `keluar`), `qty`, `unitCost` (opsional), `note` (opsional) | admin gudang |

### Keuangan (admin keuangan)

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/finance/summary` | total pemasukan, pengeluaran, dan laba | query `from`, `to` (opsional, `YYYY-MM-DD`) | admin keuangan |
| GET | `/admin/finance/entries` | daftar catatan keuangan | query `from`, `to` (opsional) | admin keuangan |
| POST | `/admin/finance/entries` | catat pemasukan atau pengeluaran manual | `type` (`pemasukan` atau `pengeluaran`), `category`, `amount`, `note` (opsional), `entryDate` (opsional) | admin keuangan |

### Dashboard, akun admin, dan pengaturan

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/dashboard` | ringkasan 30 hari terakhir | – | semua peran admin |
| GET | `/admin/users` | daftar akun admin | – | super admin |
| POST | `/admin/users` | tambah admin | `name`, `email`, `password`, `role`, `phone` (opsional) | super admin |
| PATCH | `/admin/users/:id` | ubah peran atau status | `role`, `isActive` | super admin |
| GET | `/admin/customers` | daftar pelanggan dan jumlah pesanannya | – | cs |
| GET | `/admin/customers/:id/orders` | pesanan seorang pelanggan | – | cs |
| GET | `/settings` | data toko | – | – |
| PUT | `/admin/settings` | ubah data toko | `address`, `mapQuery`, `hours`, `phone` | super admin |

`role`: `super_admin`, `admin_gudang`, `admin_keuangan`, `cs`. Akun pelanggan hanya dibuat lewat `POST /users`.

### Tarif pengiriman (admin gudang)

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/shipping-methods` | semua tarif, termasuk yang nonaktif | – | admin gudang |
| POST | `/admin/shipping-methods` | tambah tarif | `name`, `area`, `cost` | admin gudang |
| PATCH | `/admin/shipping-methods/:id` | ubah atau nonaktifkan | `name`, `area`, `cost`, `isActive` | admin gudang |
| DELETE | `/admin/shipping-methods/:id` | hapus tarif yang belum dipakai pesanan | – | admin gudang |

### Retur dan penukaran

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/orders/:id/returns` | batas waktu, barang yang bisa diajukan, dan riwayat pengajuan | – | ya |
| POST | `/orders/:id/returns` | ajukan retur atau tukar | form-data: `orderItemId`, `type` (`retur` atau `tukar`), `exchangeVariantId` (untuk tukar), `qty`, `reason`, `image` (opsional) | ya |
| GET | `/admin/returns` | semua pengajuan | – | gudang, keuangan, cs |
| PATCH | `/admin/returns/:id` | putuskan pengajuan | `status` (`disetujui`, `ditolak`, `selesai`), `restock`, `note` (wajib saat ditolak) | admin gudang; refund selesai oleh admin keuangan |

Pengajuan dibuka 7 hari sejak pesanan `selesai`. Urutan status: `diajukan` → `disetujui` → `selesai`, dan bisa `ditolak` sebelum selesai. Stok dan keuangan baru berubah saat `selesai`: retur tercatat sebagai pengeluaran `refund` (harga barang, tanpa ongkir), tukar mengurangi stok pengganti. Transfer dana dilakukan admin di luar aplikasi.

### Testimoni

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/testimonials` | 6 testimoni terbaru yang sudah disetujui | – | – |
| GET | `/testimonials/me` | ulasan sendiri dan boleh tidaknya menulis | – | ya |
| PUT | `/testimonials/me` | kirim atau ubah ulasan | `rating` (1–5), `content` (10–500 karakter) | ya |
| GET | `/admin/testimonials` | semua ulasan | – | cs |
| PATCH | `/admin/testimonials/:id` | tampilkan atau sembunyikan | `isPublished` | cs |

Ulasan hanya bisa ditulis setelah ada pesanan `selesai`, satu per akun. Ulasan baru atau yang diubah menunggu disetujui lagi. Di beranda nama tampil sebagai nama depan dan inisial.

### Promo

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/promos` | promo yang sedang berjalan | – | – |
| GET | `/admin/promos` | semua promo | – | admin gudang |
| POST | `/admin/promos` | tambah promo | `title`, `discountPercent` (1–90), `productId`, `categoryId` (keduanya `null` berarti semua produk), `startsAt`, `endsAt` | admin gudang |
| PATCH | `/admin/promos/:id` | ubah atau matikan | field promo, `isActive` | admin gudang |
| DELETE | `/admin/promos/:id` | hapus promo | – | admin gudang |

Harga setelah diskon dihitung database (`final_price`), dipakai di katalog, keranjang, dan saat pesanan dibuat. Diskon tidak dijumlahkan, dipakai yang terbesar. Pesanan yang sudah dibuat menyimpan harganya sendiri dan tidak berubah saat promo berakhir.

### Analitik pengunjung

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| POST | `/page-views` | catat halaman toko yang dibuka | `visitorId` (uuid acak), `path` | – |
| GET | `/admin/analytics/visitors` | pengunjung 30 hari terakhir | – | semua peran admin |

Yang disimpan hanya id acak per browser dan alamat halaman. Kunjungan akun admin dan halaman admin tidak dihitung. Angka pengunjung adalah perkiraan: satu orang dengan dua browser terhitung dua.

### CRM (customer service)

| Method | Alamat | Fungsi | Body | Token |
|---|---|---|---|---|
| GET | `/admin/leads` | calon pelanggan | – | cs |
| POST | `/admin/leads` | tambah | `name`, `email` atau `phone`, `source`, `status` (opsional) | cs |
| PATCH | `/admin/leads/:id` | ubah data atau status | field di atas | cs |
| DELETE | `/admin/leads/:id` | hapus beserta catatannya | – | cs |
| GET | `/admin/leads/:id/interactions` | riwayat kontak calon | – | cs |
| GET | `/admin/customers/:id/interactions` | riwayat kontak pelanggan | – | cs |
| POST | `/admin/interactions` | catat kontak | `leadId` atau `userId`, `channel`, `note` | cs |

Spasi dan strip di `phone` dibuang dan `+62` disimpan sebagai `0`. Nomor atau email yang sudah dipakai calon lain ditolak (400).

`status`: `baru`, `dihubungi`, `tertarik`, `jadi_pelanggan`, `tidak_tertarik`. `source`: `instagram`, `whatsapp`, `toko`, `website`, `lainnya`. `channel`: `whatsapp`, `telepon`, `email`, `langsung`, `lainnya`.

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
| `/` | beranda: rel baju, kategori, terlaris, cara belanja, testimoni, FAQ, peta |
| `/katalog`, `/produk/:slug` | daftar dan detail produk |
| `/masuk`, `/daftar` | login dan daftar |
| `/akun` | ubah profil dan ganti password, untuk semua akun |
| `/keranjang`, `/checkout` | keranjang dan checkout |
| `/pesanan`, `/pesanan/:id` | riwayat pesanan, pembayaran QRIS |
| `/tentang`, `/faq`, `/kontak`, `/syarat`, `/privasi` | halaman info toko |

### Hak akses

Super admin hanya mengurus akun dan data toko. Pekerjaan harian dipegang admin lain. Semua aturan diperiksa di server, tombol di halaman hanya mengikuti.

| Tindakan | Super admin | Gudang | Keuangan | CS |
|---|---|---|---|---|
| Kelola akun admin dan pengaturan toko | ya | – | – | – |
| Ubah pesanan, stok, produk, tarif ongkir (termasuk hapus) | – | ya | – | – |
| Setujui atau tolak retur, selesaikan penukaran | – | ya | – | – |
| Selesaikan pengembalian dana | – | – | ya | – |
| Verifikasi pembayaran, catatan keuangan | – | – | ya | – |
| Lihat angka pendapatan di dashboard | ya | – | ya | – |
| Lihat daftar pelanggan | – | – | – | ya |
| Tampilkan atau sembunyikan testimoni | – | – | – | ya |
| Atur promo | – | ya | – | – |
| CRM: calon pelanggan dan riwayat kontak | – | – | – | ya |
| Lihat pesanan dan retur | – | ya | retur saja | ya |

### Panel admin

| Alamat | Halaman | Peran |
|---|---|---|
| `/admin` | dashboard | semua peran admin |
| `/admin/pelanggan` | pelanggan dan riwayat pesanannya | cs |
| `/admin/crm` | calon pelanggan dan riwayat kontak | cs |
| `/admin/testimoni` | menyetujui testimoni pembeli | cs |
| `/admin/pesanan` | pesanan | admin gudang; cs hanya melihat |
| `/admin/retur` | retur dan tukar | gudang, keuangan; cs hanya melihat |
| `/admin/pembayaran` | verifikasi pembayaran | admin keuangan |
| `/admin/keuangan` | laporan keuangan | admin keuangan |
| `/admin/pengiriman` | tarif pengiriman | admin gudang |
| `/admin/stok` | stok | admin gudang |
| `/admin/produk` | tambah, ubah, dan hapus produk | admin gudang |
| `/admin/kategori` | tambah, ganti nama, dan nonaktifkan kategori | admin gudang |
| `/admin/promo` | diskon produk, kategori, atau semua produk | admin gudang |
| `/admin/pengguna` | akun admin | super admin |
| `/admin/pengaturan` | alamat, peta, jam buka, WhatsApp | super admin |

### Rel baju di beranda

Pakaian digantung di tali melengkung. Saat disorot, pakaian berputar dari tampak serong ke depan; saat diklik, panel detail terbuka dengan pilihan warna dan tampak depan, serong, dan belakang.

Data pakaian ada di [pieces.js](frontend/src/components/rail/pieces.js). Fotonya disimpan di `frontend/public/rail/` dengan nama:

```
<pakaian>-<warna>-<depan|serong|belakang>.webp
```

Contoh: `tanktop-hitam-serong.webp`. Foto harus berlatar transparan. Pakaian yang belum punya foto memakai gambar sementara `.svg`. Setelah menambah foto, daftarkan namanya di `PHOTOS` di `pieces.js`.

Alamat toko, titik peta, jam buka, dan WhatsApp diubah dari `/admin/pengaturan`. Sebelum pernah disimpan, yang dipakai adalah data contoh di [store-info.js](frontend/src/utils/store-info.js).

### Struktur frontend

```
frontend/src/
  App.jsx            daftar alamat halaman
  api/               pemanggilan backend
  auth/              status login
  layouts/           kerangka toko dan admin
  pages/store/       halaman toko
  pages/admin/       halaman admin
  components/rail/   rel baju di beranda
  components/home/   bagian-bagian beranda
  utils/             format rupiah, data toko, status pesanan
```

## Deploy dan CI

- Setiap pull request dan push ke `master` diperiksa GitHub Actions: `npm run lint` dan `npm run build` untuk backend dan frontend.
- Vercel membuat preview untuk setiap cabang dan memperbarui production saat `master` berubah.
- Di production, `/api/...` dari frontend diteruskan ke backend Vercel lewat [frontend/vercel.json](frontend/vercel.json).
- Isi `backend/.env` juga harus diisikan di pengaturan Environment Variables proyek backend di Vercel. `AKUN_UJI_PASSWORD` tidak perlu, hanya dipakai script di komputer.

Alur kerja: buat cabang baru dari `master`, commit, push, buat pull request, tunggu pengecekan lolos, lalu merge.
