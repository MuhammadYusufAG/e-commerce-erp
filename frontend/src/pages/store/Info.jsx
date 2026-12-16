import { useState } from 'react';
import { Link } from 'react-router';
import FaqList from '../../components/FaqList.jsx';
import RequiredMark from '../../components/RequiredMark.jsx';
import {
  useStore, mapEmbedUrl, mapLinkUrl, whatsappUrl,
} from '../../utils/store-info.js';

const input = 'mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal';

function Page({ title, intro, children }) {
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-semibold">{title}</h1>
      {intro && <p className="mt-2 text-[#6B6B6B]">{intro}</p>}
      <div className="mt-6 space-y-4">{children}</div>
    </article>
  );
}

function Block({ title, children }) {
  return (
    <section className="rounded-3xl bg-white p-6">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-[#6B6B6B]">{children}</div>
    </section>
  );
}

function List({ items }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export function About() {
  return (
    <Page title="Tentang kami" intro="Toko Fashion menjual pakaian katun sehari-hari yang nyaman dan pas di badan.">
      <Block title="Visi">
        <p>Menjadi toko pakaian sehari-hari pilihan yang nyaman dipakai, terjangkau, dan mudah dibeli.</p>
      </Block>
      <Block title="Misi">
        <List items={[
          'Menyediakan pakaian berbahan katun yang adem dengan ukuran yang jelas.',
          'Membuat belanja mudah, dengan pilihan bayar di tempat (COD) atau QRIS.',
          'Menjaga stok yang tampil di toko sesuai dengan stok sebenarnya.',
          'Melayani pertanyaan dan penukaran ukuran dengan cepat.',
        ]}
        />
      </Block>
      <Link to="/katalog" className="inline-block rounded-full bg-accent px-6 py-3 text-sm font-medium text-white">Lihat katalog</Link>
    </Page>
  );
}

export function Faq() {
  return (
    <Page title="Pertanyaan yang sering ditanyakan" intro="Belum terjawab? Hubungi kami lewat halaman Kontak.">
      <FaqList />
      <Link to="/kontak" className="inline-block rounded-full bg-accent px-6 py-3 text-sm font-medium text-white">Ke halaman Kontak</Link>
    </Page>
  );
}

export function Contact() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const store = useStore();

  const submit = (event) => {
    event.preventDefault();
    window.open(whatsappUrl(store.phone, `Halo Toko Fashion, saya ${name.trim()}.\n${message.trim()}`), '_blank', 'noopener');
  };

  return (
    <Page title="Kontak" intro="Tulis pesanmu, lalu kirim lewat WhatsApp.">
      <form onSubmit={submit} className="space-y-3 rounded-3xl bg-white p-6">
        <label className="block text-sm font-medium">
          Nama<RequiredMark />
          <input required minLength={3} maxLength={50} value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama kamu" className={input} />
        </label>
        <label className="block text-sm font-medium">
          Pesan<RequiredMark />
          <textarea required minLength={10} maxLength={1000} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Contoh: Apakah kaos hitam ukuran L masih ada?" className={input} />
        </label>
        <button type="submit" disabled={!store} className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-white">Kirim lewat WhatsApp</button>
      </form>
      {store && (
        <>
          <Block title="Toko">
            <p>{store.address}</p>
            <p>Jam buka: {store.hours}</p>
            <p>Telepon / WhatsApp: {store.phone}</p>
            <a href={mapLinkUrl(store.mapQuery)} target="_blank" rel="noreferrer" className="inline-block font-medium text-accent">Buka di Google Maps ↗</a>
          </Block>
          <iframe title="Peta lokasi Toko Fashion" src={mapEmbedUrl(store.mapQuery)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-3xl border-0" />
        </>
      )}
    </Page>
  );
}

export function Terms() {
  return (
    <Page title="Syarat & ketentuan" intro="Dengan membuat pesanan di Toko Fashion, kamu menyetujui ketentuan berikut.">
      <Block title="Akun">
        <List items={[
          'Data yang diisi saat mendaftar harus benar.',
          'Kamu bertanggung jawab menjaga kerahasiaan password.',
        ]}
        />
      </Block>
      <Block title="Pesanan dan harga">
        <List items={[
          'Harga, ongkir, dan total dihitung saat checkout.',
          'Stok dipesankan untukmu begitu pesanan dibuat.',
          'Toko dapat membatalkan pesanan yang tidak dibayar atau datanya tidak lengkap.',
        ]}
        />
      </Block>
      <Block title="Pembayaran">
        <List items={[
          'COD: bayar tunai kepada kurir saat barang diterima.',
          'QRIS: bayar sesuai nominal, lalu unggah bukti bayar. Pesanan diproses setelah admin mengonfirmasi.',
        ]}
        />
      </Block>
      <Block title="Pembatalan dan penukaran">
        <List items={[
          'Untuk membatalkan pesanan, hubungi kami sebelum barang dikirim.',
          'Penukaran ukuran diajukan paling lambat 7 hari setelah barang diterima, dalam keadaan belum dipakai dan belum dicuci.',
          'Pengembalian dana untuk pesanan yang sudah dibayar diproses oleh admin.',
          'Ajukan penukaran atau pengembalian dana lewat halaman detail pesanan yang sudah selesai.',
        ]}
        />
      </Block>
    </Page>
  );
}

export function Privacy() {
  return (
    <Page title="Kebijakan privasi" intro="Penjelasan tentang data yang kami simpan dan untuk apa dipakai.">
      <Block title="Data yang disimpan">
        <List items={[
          'Akun: nama, email, nomor telepon, dan password (disimpan dalam bentuk acak, tidak bisa dibaca).',
          'Belanja: alamat pengiriman, isi keranjang, dan riwayat pesanan.',
          'Kunjungan: halaman toko yang dibuka, dicatat dengan nomor acak per browser tanpa nama atau email.',
          'Pembayaran QRIS: foto bukti bayar yang kamu unggah, hanya bisa dilihat admin.',
        ]}
        />
      </Block>
      <Block title="Dipakai untuk">
        <p>Memproses, mengirim, dan mencatat pesananmu. Data tidak dijual. Alamat dan nomor telepon dibagikan seperlunya kepada kurir untuk pengiriman.</p>
      </Block>
      <Block title="Penyimpanan di browser dan pihak lain">
        <p>Browsermu menyimpan tanda masuk supaya kamu tidak perlu login berulang; tanda itu dihapus saat kamu keluar. Data toko disimpan di layanan Supabase, dan peta di halaman toko dimuat dari Google Maps.</p>
      </Block>
      <Block title="Hakmu">
        <p>Untuk memperbaiki atau menghapus data akunmu, hubungi kami lewat <Link to="/kontak" className="font-medium text-accent">halaman Kontak</Link>.</p>
      </Block>
    </Page>
  );
}
