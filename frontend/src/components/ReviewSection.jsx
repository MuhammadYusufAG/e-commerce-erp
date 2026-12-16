import { useEffect, useState } from 'react';
import { useAuth } from '../auth/auth-context.js';
import RequiredMark from './RequiredMark.jsx';

const STARS = [1, 2, 3, 4, 5];

function ReviewForm({ saved }) {
  const { authApi } = useAuth();
  const [testimonial, setTestimonial] = useState(saved);
  const [rating, setRating] = useState(saved?.rating ?? 0);
  const [content, setContent] = useState(saved?.content ?? '');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setError('');
    try {
      const data = await authApi('/testimonials/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, content }),
      });
      setTestimonial(data.testimonial);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {testimonial && (
        <p role="status" className="rounded-2xl bg-green-50 p-3 text-sm text-green-800">
          {testimonial.is_published ? 'Ulasanmu tampil di beranda.' : 'Ulasanmu terkirim dan menunggu diperiksa.'}
        </p>
      )}

      <fieldset>
        <legend className="text-sm font-medium">Penilaian<RequiredMark /></legend>
        <div className="mt-1 flex gap-1">
          {STARS.map((star) => (
            <label key={star} className={`cursor-pointer rounded-full px-1 text-3xl has-focus-visible:outline-2 has-focus-visible:outline-accent ${star <= rating ? 'text-accent' : 'text-[#D4D4D4]'}`}>
              <input type="radio" name="rating" required value={star} checked={rating === star} onChange={() => setRating(star)} className="sr-only" />
              <span aria-hidden="true">★</span>
              <span className="sr-only">{star} bintang</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-medium">
        Ulasan<RequiredMark />
        <textarea required minLength={10} maxLength={500} rows={3} value={content} onChange={(event) => setContent(event.target.value)} placeholder="Contoh: Bahannya adem, ukuran M pas di badan." className="mt-1 block w-full rounded-2xl border border-neutral-200 px-4 py-2 font-normal" />
        <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">10 sampai 500 karakter. Nama yang tampil: nama depan dan inisial.</span>
      </label>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={isBusy} className="rounded-full bg-accent px-6 py-2 text-sm font-medium text-white disabled:opacity-50">
        {isBusy && 'Mengirim...'}
        {!isBusy && (testimonial ? 'Perbarui ulasan' : 'Kirim ulasan')}
      </button>
    </form>
  );
}

// Ulasan toko, ditampilkan di halaman pesanan yang sudah selesai. Satu akun satu ulasan.
export default function ReviewSection() {
  const { authApi } = useAuth();
  const [mine, setMine] = useState(null);

  useEffect(() => {
    let ignore = false;
    authApi('/testimonials/me')
      .then((data) => {
        if (!ignore) setMine(data);
      })
      // ulasan hanya tambahan: kalau gagal dimuat, halaman pesanan tetap bisa dipakai
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [authApi]);

  if (!mine?.canWrite) return null;

  return (
    <section className="space-y-3 rounded-3xl bg-white p-5" aria-labelledby="judul-ulasan">
      <h2 id="judul-ulasan" className="font-semibold">Ulasan untuk toko</h2>
      <ReviewForm saved={mine.testimonial} />
    </section>
  );
}
