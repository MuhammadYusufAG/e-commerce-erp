# E-commerce Toko Fashion + ERP (Proyek KP Sistem Informasi)

## 1. Tujuan
Toko online (pelanggan) yang terhubung ke ERP (admin): stok berkurang otomatis saat terjual, pengiriman dikelola sampai diterima, setiap transaksi masuk laporan keuangan. Responsif, UI bersih, ada konfirmasi dan notifikasi untuk tiap tindakan. Lingkup: aplikasi saja (tanpa laporan KP).

## 2. Teknologi
| Bagian | Pilihan |
|---|---|
| Frontend | Vite, React (JavaScript), React Router, Tailwind CSS v4, motion, Recharts |
| Backend | Node.js, Express, Zod |
| Login | JWT buatan sendiri (bukan Supabase Auth) |
| Database & file | Supabase (PostgreSQL + Storage) |

## 3. Struktur folder
Ini usulan; struktur yang dibuat sendiri di proyek yang berlaku.

```
backend/
  src/{app.js, server.js, config/,
       middleware/{auth,permission,validate,error}.js,
       lib/{jwt,password,qris}.js,
       modules/<fitur>/{routes,schema,service}.js}
  supabase/migrations/   scripts/seed.js   test/
frontend/
  src/{api/, auth/, components/{rail/, StoreNavbar.jsx, ResourcePage.jsx},
       layouts/{StoreLayout,AdminLayout}, pages/{store,admin}/}
```
Toko di `/`, admin di `/admin` (satu aplikasi React). `ResourcePage.jsx` = tabel + form tambah/edit/hapus yang dipakai ulang. Saat pengembangan, Vite meneruskan `/api` ke Express.

## 4. Backend
**JWT**
- Tabel `users` (email unik, `password_hash` bcrypt, role) dan `refresh_tokens`.
- Access token 15 menit: di memori React, dikirim lewat `Authorization: Bearer`.
- Refresh token 7 hari: cookie `httpOnly`, hash disimpan di database, diganti tiap dipakai, dicabut saat logout atau ganti password.
- `.env` menyimpan kunci rahasia (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`), bukan tokennya.
- `POST /api/auth/{register,login,refresh,logout}`, `GET /api/auth/me`.
- Hak akses admin dicek ke database di tiap permintaan.
- Batas percobaan login, CORS terbatas. (`helmet` tidak dipakai.)

**Validasi Zod:** middleware `validate({ body, params, query })`; objek ketat (field tak dikenal ditolak, mis. `role` saat daftar); pesan error bahasa Indonesia; unggahan dibatasi tipe dan ukuran.

**Database:** RLS aktif di semua tabel tanpa akses publik; hanya backend yang mengakses dengan secret key. Bukti bayar disimpan privat.

## 5. Data
- Akun: `users`, `refresh_tokens`, `role_permissions`, `addresses`, `notification_prefs`
- Katalog: `categories`, `products` (tanda tampil di rel), `product_variants` (ukuran, warna, stok, stok minimum), `product_images` (warna, sisi: depan/serong/belakang), `promos`, `wishlists`, `cart_items`
- Transaksi: `orders`, `order_items`, `payments`, `payment_methods`, `shipping_methods`, `shipments`, `returns`
- ERP: `stock_movements`, `finance_entries`, `leads`, `interactions`, `page_views`
- Konten: `site_settings`, `posts`, `faqs`, `testimonials`, `contact_messages`

## 5a. ERD
Semua tabel memakai `id` uuid (`gen_random_uuid()`, kecuali disebut lain) dan `created_at`. Uang disimpan sebagai bilangan bulat rupiah. `orders.order_number` dibuat Express dengan `nanoid` (`customAlphabet`, tanpa 0/O/1/I), contoh `ORD-7KQ2M9XA`, lalu diteruskan ke `create_order`.

**Akun dan katalog**
```mermaid
erDiagram
    users ||--o{ refresh_tokens : memiliki
    users ||--o{ addresses : memiliki
    users ||--|| notification_prefs : mengatur
    users ||--o{ wishlists : menyimpan
    users ||--o{ cart_items : mengisi
    categories ||--o{ products : mengelompokkan
    products ||--o{ product_variants : memiliki
    products ||--o{ product_images : memiliki
    products ||--o{ wishlists : disimpan
    product_variants ||--o{ cart_items : dipilih
    categories |o--o{ promos : mendapat
    products |o--o{ promos : mendapat

    users {
        uuid id PK
        text name
        text email UK
        text password_hash
        text phone
        text role
        boolean is_active
    }
    refresh_tokens {
        uuid id PK
        uuid user_id FK
        text token_hash UK
        timestamptz expires_at
        timestamptz revoked_at
    }
    addresses {
        uuid id PK
        uuid user_id FK
        text recipient
        text phone
        text street
        text city
        text province
        text postal_code
        boolean is_default
    }
    notification_prefs {
        uuid user_id PK
        boolean order_updates
        boolean promos
    }
    categories {
        uuid id PK
        text name
        text slug UK
        text image_url
        boolean is_active
    }
    products {
        uuid id PK
        uuid category_id FK
        text name
        text slug UK
        text description
        text gender
        int price
        boolean show_on_rail
        boolean is_active
    }
    product_variants {
        uuid id PK
        uuid product_id FK
        text sku UK
        text size
        text color
        int stock
        int min_stock
    }
    product_images {
        uuid id PK
        uuid product_id FK
        text color
        text view
        text url
    }
    promos {
        uuid id PK
        text title
        int discount_percent
        uuid product_id FK
        uuid category_id FK
        timestamptz starts_at
        timestamptz ends_at
        boolean is_active
    }
    wishlists {
        uuid user_id PK
        uuid product_id PK
    }
    cart_items {
        uuid id PK
        uuid user_id FK
        uuid variant_id FK
        int qty
    }
```

**Transaksi, stok, keuangan**
```mermaid
erDiagram
    users ||--o{ orders : membuat
    orders ||--|{ order_items : berisi
    product_variants ||--o{ order_items : dibeli
    orders ||--|| payments : dibayar
    payment_methods ||--o{ payments : dipakai
    orders ||--|| shipments : dikirim
    shipping_methods ||--o{ shipments : dipakai
    order_items ||--o{ returns : diretur
    product_variants ||--o{ stock_movements : tercatat
    orders |o--o{ stock_movements : memicu
    payments |o--o{ finance_entries : pemasukan
    returns |o--o{ finance_entries : refund
    stock_movements |o--o{ finance_entries : pembelian

    orders {
        uuid id PK
        text order_number UK
        uuid user_id FK
        text status
        int subtotal
        int discount
        int shipping_cost
        int total
    }
    order_items {
        uuid id PK
        uuid order_id FK
        uuid variant_id FK
        text product_name
        int price
        int qty
    }
    payment_methods {
        uuid id PK
        text code UK
        text name
        text instructions
        boolean is_active
    }
    payments {
        uuid id PK
        uuid order_id FK
        uuid method_id FK
        int amount
        text status
        text proof_path
        uuid verified_by FK
        timestamptz paid_at
    }
    shipping_methods {
        uuid id PK
        text name
        text area
        int cost
        boolean is_active
    }
    shipments {
        uuid id PK
        uuid order_id FK
        uuid method_id FK
        text recipient
        text phone
        text address
        text tracking_number
        text status
        timestamptz delivered_at
    }
    returns {
        uuid id PK
        uuid order_item_id FK
        text type
        uuid exchange_variant_id FK
        int qty
        text reason
        text photo_path
        text status
        int refund_amount
    }
    stock_movements {
        uuid id PK
        uuid variant_id FK
        uuid order_id FK
        text type
        int qty
        int unit_cost
        uuid created_by FK
    }
    finance_entries {
        uuid id PK
        text type
        text category
        int amount
        uuid payment_id FK
        uuid return_id FK
        uuid stock_movement_id FK
        text note
        date entry_date
    }
```

**CRM, analitik, konten**
```mermaid
erDiagram
    users |o--o{ leads : menjadi
    leads |o--o{ interactions : punya
    users |o--o{ interactions : punya
    users |o--o{ page_views : mengunjungi
    users |o--o{ testimonials : menulis
    users |o--o{ posts : menulis

    leads {
        uuid id PK
        uuid user_id FK
        text name
        text email
        text phone
        text source
        text status
    }
    interactions {
        uuid id PK
        uuid lead_id FK
        uuid user_id FK
        text channel
        text note
        uuid created_by FK
    }
    page_views {
        uuid id PK
        uuid user_id FK
        text visitor_id
        text path
    }
    testimonials {
        uuid id PK
        uuid user_id FK
        int rating
        text content
        boolean is_published
    }
    posts {
        uuid id PK
        uuid author_id FK
        text title
        text slug UK
        text content
        boolean is_published
    }
    faqs {
        uuid id PK
        text question
        text answer
        int position
    }
    contact_messages {
        uuid id PK
        text name
        text email
        text message
    }
    site_settings {
        text key PK
        jsonb value
    }
    role_permissions {
        text role PK
        text module PK
        boolean can_read
        boolean can_write
    }
```

**Nilai status**
- `orders`: menunggu_pembayaran, menunggu_verifikasi, diproses, dikirim, selesai, dibatalkan
- `payments`: menunggu, diperiksa, lunas, ditolak
- `shipments`: disiapkan, dikirim, diterima
- `returns`: diajukan, disetujui, ditolak, selesai
- `products.gender`: pria, wanita, unisex (bawaan `unisex`)
- `role`: pelanggan, super_admin, admin_gudang, admin_keuangan, cs

## 5b. Struktur endpoint
Awalan `/api`. Sukses: `{ data, meta? }`. Gagal: `{ error: { message, fields? } }`. **CRUD** berarti `GET /x`, `POST /x`, `GET /x/:id`, `PATCH /x/:id`, `DELETE /x/:id`.

**Auth**
```
POST  /auth/register
POST  /auth/login
POST  /auth/refresh
POST  /auth/logout
GET   /auth/me
```

**Publik (tanpa login)**
```
GET   /products            ?gender=&category=&search=&page=
GET   /products/:slug
GET   /categories
GET   /promos
GET   /posts               GET /posts/:slug
GET   /faqs
GET   /testimonials
GET   /settings
GET   /payment-methods
GET   /shipping-methods
POST  /contact
POST  /orders/track        { orderNumber, email }
POST  /page-views
```

**Users (access token; ID diambil dari token, tidak ditulis di URL)**
```
PATCH  /users                          PATCH /users/password
GET    /users/notifications            PATCH /users/notifications
CRUD   /users/addresses
GET    /users/wishlist                 PUT|DELETE /users/wishlist/:productId
GET    /users/cart                     POST /users/cart
PATCH  /users/cart/:id                 DELETE /users/cart/:id
POST   /users/checkout/preview
POST   /users/orders                   GET /users/orders
GET    /users/orders/:id               POST /users/orders/:id/cancel
GET    /users/orders/:id/qris
POST   /users/orders/:id/payment-proof
POST   /users/orders/:id/received
GET    /users/returns                  POST /users/returns
POST   /users/testimonials
```
Untuk rute ber-`:id` (alamat, keranjang, pesanan), server wajib memeriksa data itu milik user di token.

**Admin (access token + hak akses)**
```
GET    /admin/dashboard
CRUD   /admin/categories
CRUD   /admin/products
CRUD   /admin/products/:id/variants
POST   /admin/products/:id/images       DELETE /admin/images/:id
CRUD   /admin/promos
GET    /admin/stock                     GET /admin/stock/low
GET    /admin/stock/movements           POST /admin/stock/movements
GET    /admin/orders                    GET /admin/orders/:id
PATCH  /admin/orders/:id/status
CRUD   /admin/payments
POST   /admin/payments/:id/verify       POST /admin/payments/:id/reject
CRUD   /admin/payment-methods
CRUD   /admin/shipments                 PATCH /admin/shipments/:id/status
CRUD   /admin/shipping-methods
GET    /admin/returns                   GET /admin/returns/:id
PATCH  /admin/returns/:id/status
CRUD   /admin/customers                 GET /admin/customers/:id/orders
CRUD   /admin/users
GET    /admin/role-permissions          PUT /admin/role-permissions
GET    /admin/settings                  PUT /admin/settings
POST   /admin/settings/logo|favicon|qris
GET    /admin/finance/summary
GET    /admin/finance/entries           POST /admin/finance/entries
CRUD   /admin/leads
CRUD   /admin/interactions
GET    /admin/crm/customers
GET    /admin/analytics/visitors|sales|top-products
CRUD   /admin/posts
CRUD   /admin/faqs
CRUD   /admin/testimonials
GET    /admin/contact-messages
```

## 5c. Aturan validasi (Zod)
Semua teks di-`trim()` dulu (kecuali password), jadi spasi saja dianggap kosong. Panjang dihitung dalam karakter.

| Field | Min | Maks | Aturan lain |
|---|---|---|---|
| Nama orang / penerima | 3 | 50 | |
| Email | – | 100 | format email, disimpan huruf kecil |
| Password | 8 | 50 | ada huruf dan angka; tidak boleh lebih dari 72 byte (batas bcrypt) |
| Nomor telepon | 10 | 15 | hanya angka, boleh diawali `+` |
| Alamat jalan | 10 | 255 | |
| Kota, provinsi | 3 | 100 | |
| Kode pos | 5 | 5 | angka |
| Nama kategori | 3 | 50 | |
| Nama produk | 3 | 120 | |
| Deskripsi produk | 10 | 2000 | |
| SKU | 3 | 40 | huruf, angka, `-` |
| Ukuran / warna | 1 / 3 | 10 / 30 | |
| Judul blog atau promo | 5 | 150 | |
| Isi blog | 50 | 20000 | |
| Pertanyaan FAQ | 10 | 200 | |
| Jawaban FAQ | 10 | 2000 | |
| Pesan kontak | 10 | 1000 | |
| Testimoni | 10 | 500 | |
| Alasan retur | 10 | 500 | |
| Catatan CRM / keuangan | 3 | 500 | |
| Nomor resi | 5 | 40 | |
| Kata pencarian | – | 100 | |
| Gender produk | – | – | `pria`, `wanita`, atau `unisex` |

| Angka | Min | Maks |
|---|---|---|
| Harga produk (rupiah) | 1.000 | 100.000.000 |
| Ongkir | 0 | 1.000.000 |
| Jumlah beli per item | 1 | 100 |
| Stok, stok minimum | 0 | 100.000 |
| Diskon promo (%) | 1 | 90 |
| Rating | 1 | 5 |
| `page` / `limit` | 1 / 1 | – / 100 |

File: gambar JPG, PNG, atau WebP, maks 2 MB; bukti bayar maks 5 MB.

Contoh `modules/auth/schema.js`:
```js
import { z } from 'zod'

export const registerSchema = z.strictObject({
  name: z.string().trim()
    .min(3, 'Nama minimal 3 karakter')
    .max(50, 'Nama maksimal 50 karakter'),
  email: z.string().trim().toLowerCase()
    .max(100, 'Email maksimal 100 karakter')
    .pipe(z.email('Format email tidak valid')),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .max(50, 'Password maksimal 50 karakter')
    .regex(/[A-Za-z]/, 'Password harus mengandung huruf')
    .regex(/[0-9]/, 'Password harus mengandung angka')
    .refine((v) => Buffer.byteLength(v) <= 72, 'Password terlalu panjang'),
})
```

## 5d. Produk
Untuk pria dan wanita: kaos, sweter, hoodie, baju wanita, kaos kaki, sepatu (masing-masing kategori). Ukuran berupa teks (`S`–`XXL`, sepatu `39`–`44`, `All Size`). Menu Pria dan Wanita juga menampilkan produk `unisex`. Hanya atasan yang masuk rel animasi (`show_on_rail`); produk lain cukup satu foto per warna.

## 6. Alur bisnis
- Checkout lewat satu fungsi database `create_order` (atomik): cek stok, kurangi stok, buat pesanan, pembayaran, pengiriman. Harga, diskon, ongkir dihitung di server.
- QRIS: menunggu pembayaran → unggah bukti → admin konfirmasi → diproses → dikirim → selesai.
- COD: diproses → dikirim → selesai (lunas saat diterima).
- Keuangan: pemasukan saat lunas; pengeluaran dari pembelian stok, refund, input manual.
- Batal/retur: stok kembali jika barang layak; refund jadi pengeluaran.

**QRIS dinamis** (`lib/qris.js`): admin unggah gambar QRIS statis DANA Bisnis (dibaca `jsQR`); server cek CRC, ubah tag `01` jadi `12`, sisipkan nominal (tag `54`), hitung ulang CRC16 (tag `63`); frontend menampilkan dengan `qrcode`. Pelunasan **tidak terdeteksi otomatis** dan ini bukan integrasi resmi DANA. Uji scan nominal kecil sebelum demo.

## 6a. OCR bukti bayar (rencana, belum dibuat)

**Tujuan:** saat pembeli banyak, admin keuangan langsung melihat bukti mana yang cocok dan mana yang perlu diteliti. **OCR hanya memberi tahu. Keputusan Lunas atau Tolak tetap di admin**, setelah melihat mutasi DANA.

**Alat:** `tesseract.js` (gratis), dijalankan di browser admin. Foto bukti tidak dikirim ke layanan luar dan server tidak bertambah berat.

**Tanda di tiap kartu pembayaran**

| Tanda | Artinya |
|---|---|
| Cocok (hijau) | nominal sama dengan tagihan, ada kata "diterima", "berhasil", atau "sukses", dan nomor atau nama toko cocok |
| Perlu diteliti (kuning) | salah satu tidak cocok; sebutkan yang mana |
| Tidak terbaca (abu-abu) | foto buram atau teksnya tidak dikenali |
| Sedang dibaca | masih antre |

Tanda selalu berupa teks dan warna, tidak warna saja. "Cocok" bukan berarti lunas: tangkapan layar yang diedit tetap terbaca cocok.

**Yang terbaca dari contoh bukti pertama**

| Isi bukti | Dipakai untuk |
|---|---|
| "Pembayaran Diterima" (bukan "berhasil") | status |
| Nominal, muncul tiga kali | dibandingkan dengan tagihan |
| Nama penerima dan kota | sama persis dengan tag `59` dan `60` pada `QRIS_STATIC` |
| Nomor acquirer di bawah "Dana" | 18 digit pertamanya ada di dalam `QRIS_STATIC`; digit terakhir tidak ikut. Penanda paling kuat bahwa uang masuk ke QRIS toko |
| No. Transaksi (terlipat dua baris) | mendeteksi bukti yang dipakai ulang; diawali tanggal `YYYYMMDD` |

Contoh kedua (OVO) menulis "Pembayaran Berhasil", tanpa nomor acquirer, dan "Kode Transaksi" berbentuk huruf dan angka; OCR bisa salah satu huruf di kode itu, jadi pendeteksi bukti ganda tetap dibantu sidik file. Nomor pesanan tidak tampil di bukti ini. Buang spasi, strip, dan ganti baris sebelum mencocokkan nomor. Aplikasi pembayar lain perlu contoh sendiri.

**Alur admin**
1. Halaman Pembayaran dibuka, semua foto diambil dulu (tautan foto hanya berlaku 5 menit).
2. Foto dibaca satu per satu secara otomatis, tanpa menekan tombol.
3. Ringkasan di atas: jumlah cocok, perlu diteliti, dan tidak terbaca.
4. Saringan per tanda. Urutan awal tetap yang paling lama menunggu.
5. Admin menekan **Lunas** atau **Tolak** satu per satu. Tidak ada "lunaskan semua".

**Tahap pengerjaan**
1. **Contoh bukti.** Kumpulkan 5 sampai 10 tangkapan layar bayar QRIS dari DANA dan bank lain, tutupi data pribadinya. Simpan di luar Git.
2. **Fungsi pencocok** `frontend/src/utils/read-proof.js`: masukan teks hasil OCR, total, dan nama toko; keluaran tanda dan alasannya. Fungsi murni, diuji dengan `node:test` memakai teks dari contoh.
3. **Halaman admin** `pages/admin/Payments.jsx`: pasang `tesseract.js` (dimuat hanya di halaman ini), antrean baca, tanda, ringkasan, saringan. Nama toko diambil dari tag `59` pada `QRIS_STATIC`, dikirim oleh `GET /payments`.
4. **Alasan penolakan.** `017-payment-review.sql` menambah `payments.reject_reason`. `PATCH /payments/:id` mewajibkan alasan untuk `ditolak` (Zod, 3 sampai 200 karakter). Pembeli melihat alasannya; alasan dikosongkan saat bukti baru diunggah.
5. **Bukti dipakai ulang.** SQL yang sama menambah `payments.proof_hash` (SHA-256, dihitung server saat unggah) dan `payments.transaction_ref` (No. Transaksi, dikirim saat admin menekan Lunas). Kalau salah satunya sama dengan pesanan lain, kartu diberi peringatan berisi nomor pesanannya. No. Transaksi tetap mengenali bukti yang dipotong atau disimpan ulang.
6. **Uji** dengan contoh bukti: nominal benar, nominal salah, foto buram, foto bukan bukti bayar, dan foto yang sama dipakai dua kali.

**Nanti, kalau perlu:** cek tanggal transaksi tidak lebih lama dari waktu pesanan (format tanggal tiap aplikasi berbeda, jadi menunggu contoh bukti). Peringatan untuk pembeli saat memilih foto **sudah dibuat**: hanya mengecek nominal dan apakah fotonya terbaca, tidak pernah bilang "cocok", dan tombol kirim tetap aktif.

## 7. Halaman
**Toko:** Beranda, Tentang Kami (visi, misi), Kontak (form, alamat, telepon, email, peta), FAQ, Syarat & Ketentuan, Kebijakan Privasi, Testimoni, Blog, Promo, Katalog + detail produk, Wishlist, Keranjang, Checkout, Pembayaran, Pengiriman/COD, Akun (profil, password, notifikasi), Riwayat Pesanan, Lacak Pesanan, Login/Daftar.

**Admin:** Dashboard, Produk, Kategori, Stok (peringatan habis), Pesanan, Pembayaran, Pengiriman, Pengembalian & Penukaran, Pelanggan (+ riwayat pesanan), Pengguna & Hak Akses, Pengaturan Website (umum, logo, favicon, kontak), Laporan Keuangan, CRM, Analitik (pengunjung, penjualan, terlaris), Konten (blog, FAQ, testimoni).

**Penyesuaian:** halaman ganda di slide dibuat sekali; ada tombol ajukan retur di Riwayat Pesanan; data yang punya riwayat transaksi dinonaktifkan, bukan dihapus; notifikasi hanya di dalam aplikasi.

## 8. Desain
- **Warna:** satu aksen biru kobalt `#1B2CC1` (muda `#E8EAF9`); teks `#171717`, redup `#6B6B6B`, garis `#EDEDED`, kartu `#FFFFFF`, latar toko `#F2F1EC`, latar admin `#F3F3F3`. Status dibedakan dengan ikon dan label.
- **Font:** Poppins (`@fontsource/poppins`, 400/500/600/700); tabel admin 14px.
- **Navbar toko:** Glass Surface React Bits (`npx shadcn@latest add @react-bits/GlassSurface-JS-CSS`), melayang, `width="100%"`, ada sedikit lapisan warna agar teks terbaca; `refraction={false}` bila tersendat di Safari/Firefox. Admin memakai navigasi polos.
- **Beranda** (referensi: Dribbble 27858549, Roobinium Wear): baju tergantung di rel; disorot berputar serong → depan; diklik membesar ke tengah, yang lain memburam; label gantung untuk warna, tombol Depan/Belakang, tombol detail. Dibuat dengan foto 2D + `motion` (`layoutId`, pegas, blur, crossfade), tanpa 3D. Di HP rel digeser dan diketuk; hormati "kurangi gerakan". Komponen: `components/rail/{ClothingRail,RailItem,PieceViewer,ColorTags}.jsx`.
- **Dashboard** (tata letak Dribbble 26300624, Bento Cards; warnanya tidak diikuti): 4 kartu angka (pendapatan, pesanan baru, menunggu verifikasi, stok menipis), pesanan perlu diproses, grafik penjualan, kartu fokus biru kobalt "Verifikasi QRIS", pengiriman hari ini. Kolom: 4 desktop, 2 tablet, 1 HP.

## 9. Tahapan
1. Fondasi: server Express, `.gitignore`, `git init`, `.env`, kerangka React, skema database, JWT, Zod, tema.
2. Katalog dan animasi beranda.
3. Transaksi: keranjang, checkout, COD, QRIS, riwayat, lacak.
4. Operasional ERP: pesanan, pembayaran, pengiriman, stok, keuangan, retur.
5. Manajemen: dashboard, pelanggan, pengguna, pengaturan, CRM, analitik.
6. Halaman informasi dan akun.
7. Pemolesan: responsif, notifikasi, data contoh, README.

## 10. Verifikasi
- `node:test` + `supertest`: token palsu/kedaluwarsa ditolak, refresh token lama tidak bisa dipakai, input salah ditolak, hak akses, QRIS, total pesanan.
- Stok tidak bisa minus, termasuk dua checkout bersamaan.
- Uji ujung ke ujung: daftar → belanja → bayar → konfirmasi → kirim → selesai; cek stok dan keuangan.
- Cek tampilan mobile, tablet, desktop.

## 11. Yang disiapkan sendiri
Proyek Supabase dan secret key; foto baju; gambar QRIS statis DANA Bisnis; nama toko, logo, alamat.

## Lampiran: prompt foto produk
**Depan** (ganti `[GARMENT]`):
```text
Professional e-commerce product photo of [GARMENT], hanging on a natural light-wood hanger with a thin metal hook. Straight front view, camera at chest height, no perspective distortion. The hanger hook is centered horizontally near the top edge, the whole garment is fully visible with even margins. Realistic fabric texture with soft natural folds, slight volume as if on an invisible body. Soft diffused studio light from the upper left, no harsh shadows. Plain solid neutral grey background (#BDBDBD), no floor, no cast shadow. No logo, no text, no print, no person, no mannequin. Vertical 4:5 aspect ratio, high resolution, sharp focus.
```
| `[GARMENT]` | Warna kedua |
|---|---|
| a black sleeveless cotton tank top | cream |
| an off-white oversized pullover hoodie with drawstrings and a front kangaroo pocket | black |
| a dusty lavender relaxed-fit short sleeve cotton t-shirt with a ribbed crew neck | white |
| a charcoal grey heavyweight oversized t-shirt with dropped shoulders | sage green |

**Ganti warna** (unggah foto depan):
```text
Use the attached image as the exact reference. Change only the garment color to [COLOR], with fabric folds still clearly visible. Keep the shape, folds, hanger, position, scale, lighting, grey background and framing exactly the same. No logo, no text.
```
**Serong** (unggah foto depan):
```text
Re-photograph this garment from a clearly different angle. The garment and hanger have turned 60 degrees to the right on the vertical axis, a strong side-angled view that must look obviously different from the attached front view. The garment appears much narrower, about 60% of its front width. The near side seam and near sleeve are large and fully visible in the foreground; the far sleeve is almost completely hidden behind the body. The hanger is seen at a steep diagonal, one end close to the camera and the other receding. The neckline opening is seen from the side. Keep only the same color, fabric, hanger material, lighting and grey background. Hook centered near the top edge. No logo, no text.
```
**Belakang** (unggah foto depan):
```text
Use the attached image as the exact reference. Show the back of the same garment on the same hanger, straight back view. Keep identical color, fabric, proportions, hanger, hook position, scale, lighting, grey background and framing. No logo, no text.
```
Hasil: 4 produk × 2 warna × 3 sisi = 24 foto. Hapus latar, simpan PNG, nama seperti `tank-hitam-depan.png`, ukuran kanvas seragam (mis. 1200×1500). Logo toko ditempel belakangan.
