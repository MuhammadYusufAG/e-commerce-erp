# E-commerce Fashion + ERP

Proyek Kerja Praktek Sistem Informasi: toko online fashion untuk pria dan wanita yang terhubung ke sistem ERP (stok, pengiriman, dan keuangan).

## Status

| Bagian | Kondisi |
|---|---|
| Backend: daftar, login, profil (JWT) | selesai |
| Backend: katalog, pesanan, pembayaran, ERP | belum |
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

Salin isi [backend/database/001-users-authentications.sql](backend/database/001-users-authentications.sql) ke **SQL Editor** Supabase, lalu jalankan.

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
