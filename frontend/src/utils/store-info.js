// Data toko yang dipakai beranda dan halaman info, supaya cukup diubah di satu tempat.
// Alamat dan titik peta masih contoh; ganti dengan yang asli.
export const STORE = {
  address: 'Jl. Contoh No. 1, Jakarta Pusat, DKI Jakarta 10110',
  mapQuery: 'Monumen Nasional, Jakarta',
  hours: 'Senin–Sabtu, 09.00–17.00',
  phone: '0882-1086-1851',
};

export const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(STORE.mapQuery)}&z=15&output=embed`;
export const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.mapQuery)}`;

// nomor 08xx diubah ke format internasional 628xx untuk tautan WhatsApp
export const whatsappUrl = (text) => `https://wa.me/${STORE.phone.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(text)}`;

export const FAQS = [
  { q: 'Bagaimana cara bayar dengan QRIS?', a: 'Setelah checkout, scan QRIS yang muncul, bayar sesuai nominal, lalu unggah bukti bayar. Admin akan mengonfirmasi pesanan Anda.' },
  { q: 'Apakah bisa bayar di tempat (COD)?', a: 'Bisa. Pilih COD saat checkout dan bayar ke kurir ketika barang sampai.' },
  { q: 'Kalau ukurannya tidak pas?', a: 'Hubungi kami lewat WhatsApp paling lambat 7 hari setelah barang diterima, sertakan nomor pesanan.' },
  { q: 'Berapa lama pengiriman?', a: 'Pesanan dikemas di hari yang sama atau besoknya. Lama pengiriman tergantung kota tujuan.' },
];
