# Panduan demo Toko Fashion

Cerita demonya satu garis: **pembeli memesan, admin memprosesnya, uang dan stok tercatat sendiri.**

- Toko online: <https://e-commerce-erp-lc2p.vercel.app>
- Password semua akun uji: lihat `backend/.env`, baris `AKUN_UJI_PASSWORD`. Jangan ditulis di file ini, karena repo-nya publik.

## Sebelum hari demo

- [ ] Coba seluruh urutan di bawah **satu kali** di toko online. Alur login dan belanja di sana belum pernah dicoba.
- [ ] Coba pembayaran QRIS di toko online. Kalau QR tidak muncul, periksa `QRIS_STATIC` di Environment Variables proyek backend di Vercel.
- [ ] Batalkan pesanan lama yang masih menggantung, misalnya `ORD-H89EXD25`.
- [ ] Siapkan foto apa saja sebagai "bukti bayar" (PNG, JPG, atau WebP, maksimal 2 MB).
- [ ] Buat satu pesanan yang sudah **selesai** sebagai cadangan, untuk menunjukkan retur dan ulasan.

**Penting soal login.** Satu browser hanya bisa menyimpan satu akun. Tab baru ikut memakai akun yang sama. Supaya tidak bolak-balik keluar masuk, buka tiga jendela yang terpisah:

| Jendela | Akun |
|---|---|
| Chrome biasa | `pelanggan@uji.test` |
| Chrome penyamaran (Ctrl+Shift+N) | `gudang@uji.test` |
| Edge atau browser lain | `keuangan@uji.test`, lalu `cs@uji.test`, lalu `super@uji.test` |

## Urutan demo

### 1. Toko dilihat pengunjung (belum login)

1. Buka beranda. Sorot pakaian di gantungan, klik satu, ganti warna dan tampak.
2. Buka **Katalog**, saring per kategori, buka satu produk.

Yang disampaikan: stok per ukuran dan warna diambil dari database.

### 2. Admin gudang membuat promo

1. Masuk sebagai `gudang@uji.test`, buka **Promo**.
2. Isi judul, diskon 20%, pilih satu produk, tanggal hari ini sampai besok, lalu **Tambah promo**.
3. Muat ulang toko: banner muncul di beranda dan harga lama dicoret.

Yang disampaikan: harga diskon dihitung database, jadi tidak bisa diubah dari browser.

### 3. Pelanggan memesan

1. Masuk sebagai `pelanggan@uji.test`.
2. Pilih produk, **Tambah ke keranjang**, buka **Keranjang**, lalu **Checkout**.
3. Pilih alamat, ongkir, dan **QRIS**, lalu **Buat pesanan**.
4. Tunjukkan kode QR yang nominalnya sudah sesuai total, lalu unggah bukti bayar.

> Memindai QR dan membayar berarti mengirim uang sungguhan ke DANA toko. Untuk demo, cukup tunjukkan QR-nya lalu unggah foto contoh, atau pakai "Kaos Uji Coba" seharga Rp 1.000 kalau ingin benar-benar membayar.

Kalau QRIS bermasalah, pakai **Bayar di tempat (COD)** dan lewati langkah 4.

### 4. Admin keuangan memeriksa pembayaran

1. Masuk sebagai `keuangan@uji.test`, buka **Pembayaran**.
2. Buka bukti bayar, tekan **Lunas**, lalu **Ya**.

Yang disampaikan: konfirmasi dilakukan manusia; aplikasi tidak membaca mutasi DANA.

### 5. Admin gudang mengirim

1. Di jendela gudang, buka **Pesanan**.
2. Tekan **Kirim**, isi nomor resi.
3. Tekan **Tandai selesai**.
4. Buka **Stok**: jumlahnya sudah berkurang sejak pesanan dibuat, dan tercatat di riwayat.

### 6. Pelanggan mengajukan tukar dan memberi ulasan

1. Di jendela pelanggan, buka **Pesanan**, pilih pesanan yang sudah selesai.
2. Di **Retur & tukar**, tekan **Ajukan retur atau tukar**, pilih tukar ukuran, lalu **Kirim pengajuan**.
3. Di **Ulasan untuk toko**, beri bintang dan teks, lalu **Kirim ulasan**.

### 7. Admin gudang menyetujui penukaran

1. Buka **Retur**, tekan **Setujui**.
2. Tekan **Barang sudah diterima**: stok barang pengganti berkurang.

Pengembalian dana (retur) hanya bisa diselesaikan admin keuangan, dan tercatat sebagai pengeluaran.

### 8. Customer service

1. Masuk sebagai `cs@uji.test`.
2. Buka **Pelanggan**, cari pelanggan tadi, lihat riwayat pesanannya.
3. Buka **Testimoni**, tekan **Tampilkan di beranda**. Muat ulang beranda.
4. Buka **CRM**, tambah satu calon pelanggan, tekan **Catatan** untuk mencatat percakapan, lalu ubah statusnya.

### 9. Laporan

1. Masuk sebagai `keuangan@uji.test`.
2. **Keuangan**: pemasukan dari pesanan tadi sudah masuk. Tunjukkan **+ Catat transaksi**.
3. **Dashboard**: pendapatan, alur pesanan, produk terlaris, dan pengunjung toko.

### 10. Super admin

1. Masuk sebagai `super@uji.test`.
2. **Admin**: tambah akun dan atur peran. **Pengaturan**: alamat, peta, jam buka, WhatsApp.
3. Tunjukkan bahwa menu Pesanan dan Stok tidak ada untuk super admin.

Yang disampaikan: tiap peran hanya bisa mengerjakan tugasnya, dan aturan itu diperiksa di server.

## Kalau waktunya pendek

Cukup langkah **3, 4, 5, dan 9**: pesan, bayar, kirim, lalu uang dan stok tercatat.

## Kalau internet atau situs online bermasalah

Jalankan di komputer sendiri, di dua terminal. Database-nya tetap butuh internet.

```powershell
cd C:\Users\Lenovo\OneDrive\Dokumen\Program\claude\ecommerce-erp\backend; npm run start:dev
```

```powershell
cd C:\Users\Lenovo\OneDrive\Dokumen\Program\claude\ecommerce-erp\frontend; npm run dev
```

Lalu buka <http://localhost:5173>. Siapkan juga tangkapan layar tiap langkah, untuk jaga-jaga kalau tidak ada internet sama sekali.

## Pertanyaan yang mungkin ditanyakan

| Pertanyaan | Jawaban singkat |
|---|---|
| Apa bagian ERP-nya? | Satu data dipakai bersama: pesanan mengurangi stok, pembayaran dan retur masuk ke keuangan, dan dashboard merangkumnya. |
| Bagaimana loginnya? | JWT buatan sendiri. Access token 15 menit, refresh token 7 hari. Password disimpan dalam bentuk acak (bcrypt). |
| Bagaimana mencegah harga diubah pembeli? | Harga, ongkir, diskon, dan stok dihitung di server dan database. |
| Bagaimana kalau dua orang membeli stok terakhir? | Pesanan dibuat oleh satu fungsi database yang mengunci baris stok, jadi yang kedua ditolak. |
| Apakah QRIS-nya resmi? | Bukan integrasi resmi DANA. QR dibuat dari QRIS statis toko dengan nominal pesanan, lalu admin mengonfirmasi manual. |
| Bagaimana input diamankan? | Semua input diperiksa Zod di server, dan hak akses dicek di tiap permintaan admin. |
| Apa kekurangannya? | Pembayaran belum otomatis, notifikasi email belum ada, serta blog belum dibuat. |

## Sesudah demo

- [ ] Matikan promo percobaan.
- [ ] Sembunyikan "Kaos Uji Coba" dan nonaktifkan ongkir "Gratis (Uji coba)".
- [ ] Nonaktifkan akun `@uji.test` kalau toko akan dipakai sungguhan.
