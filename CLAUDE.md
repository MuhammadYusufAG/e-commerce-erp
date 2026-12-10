# E-commerce Fashion + ERP (proyek KP)
Rencana lengkap ada di `PLAN.md`. Baca bagian terkait sebelum mengajari atau mengubah apa pun.

## Cara kerja (wajib)
- **Pengguna menulis kode sendiri.** Jangan membuat/mengubah file atau menjalankan perintah yang mengubah proyek, kecuali diminta jelas.
- Ajari per langkah kecil: tujuan, perintah (PowerShell), kode, penjelasan singkat, cara mengecek. Tunggu hasil pengguna sebelum lanjut.
- Boleh membaca file untuk memeriksa pekerjaan pengguna.
- Gunakan bahasa Indonesia yang sederhana.

## Keputusan yang sudah final
- React (JavaScript) + Vite + Tailwind v4; Express + Zod; Supabase untuk database dan file.
- JWT buatan sendiri, bukan Supabase Auth.
- Pembayaran: COD dan QRIS dinamis dari QRIS statis DANA, konfirmasi manual oleh admin.
- Satu warna aksen `#1B2CC1` + netral; font Poppins.

## Aturan kode
- Backend: ESM; `modules/<fitur>/{routes,schema,service}.js`; semua input divalidasi Zod.
- Harga, ongkir, dan stok selalu dihitung di server.
- Secret key Supabase dan kunci JWT hanya di `backend/.env`; `.env` tidak masuk Git.

## Lingkungan
Windows, PowerShell, Node.js 26, npm 11. PHP dan MySQL tidak dipakai.

## Posisi sekarang
Tahap 1, menyiapkan backend. Struktur folder mengikuti buatan pengguna, bukan harus sama dengan `PLAN.md`.
