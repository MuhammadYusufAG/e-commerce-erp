import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import QRCode from 'qrcode';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';
import RequiredMark from '../../components/RequiredMark.jsx';
import ReturnSection from '../../components/ReturnSection.jsx';
import ReviewSection from '../../components/ReviewSection.jsx';
import { statusOf } from '../../utils/order-status.js';
import { readImage } from '../../utils/ocr.js';
import { buyerWarning } from '../../utils/read-proof.js';

const PROOF_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_PROOF_SIZE = 2 * 1024 * 1024; // sama dengan batas di server

// Bagian QRIS: kode QR sesuai total + form unggah bukti bayar
function QrisPayment({ order, onUploaded }) {
  const { authApi } = useAuth();
  const [qr, setQr] = useState({ orderId: null, src: '', error: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [photoCheck, setPhotoCheck] = useState({ file: null, warning: '' });
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Teks QRIS dibuat server dari total pesanan, lalu digambar menjadi kode QR di browser
  useEffect(() => {
    let ignore = false;
    authApi(`/orders/${order.id}/qris`)
      .then((data) => QRCode.toDataURL(data.qris, { width: 320, margin: 1 }))
      .then((src) => {
        if (!ignore) setQr({ orderId: order.id, src, error: '' });
      })
      .catch((err) => {
        if (!ignore) setQr({ orderId: order.id, src: '', error: err.message });
      });
    return () => {
      ignore = true;
    };
  }, [order.id, authApi]);

  // Hapus pratinjau lama dari memori saat foto diganti
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const handleFile = (event) => {
    const chosen = event.target.files[0];
    let problem = '';
    if (chosen && !PROOF_TYPES.includes(chosen.type)) problem = 'Foto harus PNG, JPG, atau WebP';
    else if (chosen && chosen.size > MAX_PROOF_SIZE) problem = 'Ukuran foto maksimal 2 MB';
    setError(problem);
    // foto sebelumnya harus ikut dibuang, supaya tidak terkirim tanpa disadari
    if (!chosen || problem) {
      event.target.value = '';
      setFile(null);
      setPreview('');
      return;
    }
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
    // hanya mengingatkan; kalau OCR gagal, pembeli tetap bisa mengirim
    readImage(chosen)
      .then((text) => buyerWarning(text, order.total))
      .catch(() => '')
      .then((warning) => setPhotoCheck({ file: chosen, warning }));
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    setIsUploading(true);
    setError('');
    try {
      // Nama field harus "image", sesuai middleware upload di server
      const body = new FormData();
      body.append('image', file);
      await authApi(`/orders/${order.id}/payment-proof`, { method: 'POST', body });
      onUploaded();
    } catch (err) {
      setError(err.message);
      setIsUploading(false);
    }
  };

  const isQrLoading = qr.orderId !== order.id;

  return (
    <section className="rounded-3xl bg-white p-5" aria-labelledby="judul-qris">
      <h2 id="judul-qris" className="font-semibold">Bayar dengan QRIS</h2>
      {order.payment?.status === 'ditolak' && (
        <p role="alert" className="mt-2 rounded-2xl bg-red-50 p-3 text-sm text-red-700">
          Bukti bayar sebelumnya ditolak{order.payment.reject_reason ? `: ${order.payment.reject_reason}` : ''}. Pastikan nominal sesuai, lalu unggah bukti yang baru.
        </p>
      )}

      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-[#6B6B6B]">
        <li>Buka aplikasi bank atau dompet digital, pilih menu scan QRIS.</li>
        <li>Pastikan nominal yang muncul <span className="font-medium text-[#171717]">{formatRupiah(order.total)}</span>.</li>
        <li>Setelah berhasil, simpan tangkapan layar bukti bayar dan unggah di bawah.</li>
      </ol>

      <div className="mt-4 flex justify-center">
        {isQrLoading && <div role="status" aria-label="Memuat QRIS" className="size-64 rounded-2xl bg-[#EDEDED] motion-safe:animate-pulse" />}
        {!isQrLoading && qr.src && (
          <img src={qr.src} alt={`Kode QRIS senilai ${formatRupiah(order.total)}`} className="size-64 rounded-2xl border border-[#EDEDED] p-2" />
        )}
        {!isQrLoading && qr.error && <p role="alert" className="text-sm text-red-600">{qr.error}</p>}
      </div>
      <p className="mt-2 text-center text-sm">Total: <span className="font-semibold">{formatRupiah(order.total)}</span></p>

      <form onSubmit={handleUpload} className="mt-5 border-t border-[#EDEDED] pt-5">
        <label className="block text-sm font-medium">
          Bukti bayar<RequiredMark />
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            required
            onChange={handleFile}
            className="mt-1 block w-full text-sm text-[#6B6B6B] file:mr-3 file:rounded-full file:border-0 file:bg-accent-soft file:px-4 file:py-2 file:text-sm file:font-medium file:text-accent"
          />
          <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">PNG, JPG, atau WebP, maksimal 2 MB</span>
        </label>

        {preview && <img src={preview} alt="Pratinjau bukti bayar" className="mt-3 max-h-64 rounded-2xl border border-[#EDEDED] object-contain" />}
        {file && photoCheck.file !== file && <p role="status" className="mt-3 text-sm text-[#6B6B6B]">Memeriksa foto...</p>}
        {file && photoCheck.file === file && photoCheck.warning && (
          <p role="alert" className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">{photoCheck.warning}</p>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={!file || isUploading} className="mt-4 w-full rounded-full bg-accent py-3 text-sm font-medium text-white disabled:opacity-50">
          {isUploading ? 'Mengunggah...' : 'Kirim bukti bayar'}
        </button>
      </form>
    </section>
  );
}

// Kerangka abu-abu selama pesanan dimuat
function OrderSkeleton() {
  const block = 'rounded-full bg-[#EDEDED] motion-safe:animate-pulse';

  return (
    <div role="status" className="mx-auto max-w-2xl space-y-4">
      <span className="sr-only">Memuat pesanan...</span>
      <div className={`h-9 w-56 ${block}`} />
      <div className="space-y-3 rounded-3xl bg-white p-5">
        <div className={`h-4 w-1/3 ${block}`} />
        <div className="mx-auto size-64 rounded-2xl bg-[#EDEDED] motion-safe:animate-pulse" />
      </div>
      <div className="space-y-3 rounded-3xl bg-white p-5">
        <div className={`h-4 w-full ${block}`} />
        <div className={`h-4 w-2/3 ${block}`} />
      </div>
    </div>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const { user, isLoading: isAuthLoading, authApi } = useAuth();
  const [result, setResult] = useState({ id: null, order: null, error: '' });

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    authApi(`/orders/${id}`)
      .then((data) => {
        if (!ignore) setResult({ id, order: data.order, error: '' });
      })
      .catch((err) => {
        if (!ignore) setResult({ id, order: null, error: err.message });
      });
    return () => {
      ignore = true;
    };
  }, [id, user, authApi]);

  // Setelah bukti terkirim, ambil ulang pesanan supaya status ikut berubah
  const reloadOrder = async () => {
    const data = await authApi(`/orders/${id}`);
    setResult({ id, order: data.order, error: '' });
  };

  if (isAuthLoading) return <OrderSkeleton />;
  if (!user) return <Navigate to="/masuk" replace />;
  if (result.id !== id) return <OrderSkeleton />;
  if (result.error) {
    return (
      <div>
        <p role="alert">{result.error}</p>
        <Link to="/" className="mt-2 inline-block text-accent">← Kembali ke beranda</Link>
      </div>
    );
  }

  const { order } = result;
  const [statusLabel, statusClass] = statusOf(order.status);
  const isQris = order.payment?.method === 'qris';
  const needsPayment = isQris && order.status === 'menunggu_pembayaran';

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <p className="text-xs tracking-widest text-[#6B6B6B] uppercase">Pesanan</p>
        <h1 className="mt-1 text-3xl font-semibold">{order.order_number}</h1>
        <p className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>{statusLabel}</p>
      </div>

      {needsPayment && <QrisPayment order={order} onUploaded={reloadOrder} />}

      {order.status === 'menunggu_verifikasi' && (
        <p className="rounded-3xl bg-white p-5 text-sm text-[#6B6B6B]">
          Bukti bayar sudah terkirim. Admin akan memeriksanya, lalu pesanan diproses.
        </p>
      )}
      {!isQris && order.status === 'diproses' && (
        <p className="rounded-3xl bg-white p-5 text-sm text-[#6B6B6B]">
          Pesanan COD sedang diproses. Siapkan uang tunai {formatRupiah(order.total)} saat kurir datang.
        </p>
      )}

      <section className="rounded-3xl bg-white p-5" aria-labelledby="judul-rincian">
        <h2 id="judul-rincian" className="font-semibold">Rincian</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span>{item.product_name} <span className="text-[#6B6B6B]">× {item.qty}</span></span>
              <span>{formatRupiah(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-[#EDEDED] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#6B6B6B]">Subtotal</dt>
            <dd>{formatRupiah(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#6B6B6B]">Ongkir</dt>
            <dd>{formatRupiah(order.shipping_cost)}</dd>
          </div>
          <div className="flex justify-between pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatRupiah(order.total)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-[#6B6B6B]">Pembayaran: {isQris ? 'QRIS' : 'Bayar di tempat (COD)'}</p>
      </section>

      {order.shipment && (
        <section className="rounded-3xl bg-white p-5 text-sm" aria-labelledby="judul-kirim">
          <h2 id="judul-kirim" className="font-semibold">Pengiriman</h2>
          <p className="mt-2 font-medium">{order.shipment.recipient} <span className="font-normal text-[#6B6B6B]">· {order.shipment.phone}</span></p>
          <p className="mt-1 text-[#6B6B6B]">{order.shipment.address}</p>
          <p className="mt-2 text-[#6B6B6B]">
            {order.shipment.method?.name} · {order.shipment.method?.area}
            {order.shipment.tracking_number && ` · Resi ${order.shipment.tracking_number}`}
          </p>
        </section>
      )}

      {order.status === 'selesai' && <ReturnSection orderId={order.id} />}
      {order.status === 'selesai' && <ReviewSection />}

      <div className="flex gap-4 text-sm">
        <Link to="/pesanan" className="text-accent">← Semua pesanan</Link>
        <Link to="/" className="text-[#6B6B6B] hover:text-accent">Lanjut belanja</Link>
      </div>
    </div>
  );
}
