import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';

export default function Testimonials() {
  const { authApi } = useAuth();
  const [testimonials, setTestimonials] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => authApi('/admin/testimonials')
    .then((data) => setTestimonials(data.testimonials))
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (testimonial) => {
    setBusyId(testimonial.id);
    setError('');
    try {
      await authApi(`/admin/testimonials/${testimonial.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !testimonial.is_published }),
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">Testimoni</h1>
      <p className="text-sm text-[#6B6B6B]">Ulasan pembeli tampil di beranda setelah kamu setujui. Beranda menampilkan 6 yang terbaru.</p>

      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!testimonials && !error && (
        <div role="status" className="mt-4 h-48 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat testimoni...</span>
        </div>
      )}
      {testimonials?.length === 0 && <p className="mt-10 text-center text-sm text-[#6B6B6B]">Belum ada ulasan.</p>}

      <ul className="mt-4 space-y-3">
        {testimonials?.map((testimonial) => (
          <li key={testimonial.id} className="rounded-3xl bg-white p-5 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{testimonial.user?.name}</p>
                <p className="text-xs text-[#6B6B6B]">{testimonial.user?.email}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${testimonial.is_published ? 'bg-green-100 text-green-800' : 'bg-neutral-200 text-neutral-700'}`}>
                {testimonial.is_published ? 'Tampil di beranda' : 'Belum tampil'}
              </span>
            </div>
            <p className="mt-2 text-accent" role="img" aria-label={`${testimonial.rating} dari 5 bintang`}>
              {'★'.repeat(testimonial.rating)}<span className="text-[#D4D4D4]">{'★'.repeat(5 - testimonial.rating)}</span>
            </p>
            <p className="mt-1 break-words whitespace-pre-line">{testimonial.content}</p>
            <button
              type="button"
              disabled={busyId === testimonial.id}
              onClick={() => toggle(testimonial)}
              className="mt-3 rounded-full border border-[#EDEDED] px-4 py-2 font-medium hover:border-accent disabled:opacity-50"
            >
              {testimonial.is_published ? 'Sembunyikan' : 'Tampilkan di beranda'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
