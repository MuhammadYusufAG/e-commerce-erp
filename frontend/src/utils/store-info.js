import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

// Dipakai selama super admin belum menyimpan apa pun di halaman Pengaturan
export const DEFAULT_STORE = {
  address: 'Jl. Contoh No. 1, Jakarta Pusat, DKI Jakarta 10110',
  mapQuery: 'Monumen Nasional, Jakarta',
  hours: 'Senin–Sabtu, 09.00–17.00',
  phone: '0882-1086-1851',
};

let saved = null; // data terakhir, supaya pindah halaman tidak mengambil ulang
let request = null;

const loadStore = () => {
  request ??= api('/settings')
    .then((data) => {
      saved = data.store ?? DEFAULT_STORE;
      return saved;
    })
    .catch(() => {
      request = null; // gagal: coba lagi lain kali
      return DEFAULT_STORE;
    });
  return request;
};

// dipanggil halaman Pengaturan setelah menyimpan
export const setSavedStore = (store) => {
  saved = store;
  request = Promise.resolve(store);
};

// null selama data belum datang, supaya alamat contoh tidak sempat berkedip
export const useStore = () => {
  const [store, setStore] = useState(saved);

  useEffect(() => {
    let ignore = false;
    loadStore().then((data) => {
      if (!ignore) setStore(data);
    });
    return () => {
      ignore = true;
    };
  }, []);

  return store;
};

export const mapEmbedUrl = (query) => `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
export const mapLinkUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

// nomor 08xx diubah ke format internasional 628xx untuk tautan WhatsApp
export const whatsappUrl = (phone, text) => `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(text)}`;

export const FAQS = [
  { q: 'Bagaimana cara bayar dengan QRIS?', a: 'Setelah checkout, scan QRIS yang muncul, bayar sesuai nominal, lalu unggah bukti bayar. Admin akan mengonfirmasi pesanan Anda.' },
  { q: 'Apakah bisa bayar di tempat (COD)?', a: 'Bisa. Pilih COD saat checkout dan bayar ke kurir ketika barang sampai.' },
  { q: 'Kalau ukurannya tidak pas?', a: 'Buka halaman pesanan yang sudah selesai, lalu pilih Ajukan retur atau tukar, paling lambat 7 hari setelah barang diterima.' },
  { q: 'Berapa lama pengiriman?', a: 'Pesanan dikemas di hari yang sama atau besoknya. Lama pengiriman tergantung kota tujuan.' },
];
