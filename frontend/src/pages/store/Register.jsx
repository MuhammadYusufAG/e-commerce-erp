import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '../../auth/auth-context.js';
import RequiredMark from '../../components/RequiredMark.jsx';
import { FormSkeleton } from '../../components/Skeleton.jsx';

const inputClass = 'mt-1 w-full rounded-xl border border-neutral-200 bg-white px-4 py-2 font-normal placeholder:text-neutral-400';

export default function Register() {
  const { user, isLoading, register } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phone: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Satu fungsi untuk semua kolom: update('name') mengubah form.name, dan seterusnya
  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    // Konfirmasi password hanya dicek di sini, tidak dikirim ke server
    if (form.password !== form.confirmPassword) {
      setError('Konfirmasi password tidak sama');
      return;
    }
    setIsSubmitting(true);
    try {
      // Nomor HP boleh kosong; kalau kosong tidak ikut dikirim
      const { name, email, password, phone } = form;
      await register(phone ? { name, email, password, phone } : { name, email, password });
    } catch (err) {
      setError(err.message);
    }
    setIsSubmitting(false);
  };

  if (isLoading) return <FormSkeleton fields={5} />;
  // Setelah berhasil daftar, user langsung masuk dan diarahkan ke beranda
  if (user) return <Navigate to="/" replace />;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm rounded-3xl bg-white p-6">
      <h1 className="text-2xl font-semibold">Daftar</h1>
      <p className="mt-1 text-xs text-neutral-500">Kolom bertanda <span className="text-red-600">*</span> wajib diisi</p>

      <label className="mt-4 block text-sm font-medium">
        Nama<RequiredMark />
        <input required minLength={3} maxLength={50} autoComplete="name" placeholder="Contoh: Budi Santoso" value={form.name} onChange={update('name')} className={inputClass} />
      </label>

      <label className="mt-3 block text-sm font-medium">
        Email<RequiredMark />
        <input type="email" required maxLength={100} autoComplete="email" placeholder="Contoh: budi@gmail.com" value={form.email} onChange={update('email')} className={inputClass} />
      </label>

      <label className="mt-3 block text-sm font-medium">
        Password<RequiredMark />
        <input type="password" required minLength={8} maxLength={50} autoComplete="new-password" placeholder="Buat password" value={form.password} onChange={update('password')} className={inputClass} />
        <span className="mt-1 block text-xs font-normal text-neutral-500">Minimal 8 karakter, ada huruf dan angka</span>
      </label>

      <label className="mt-3 block text-sm font-medium">
        Konfirmasi password<RequiredMark />
        <input type="password" required maxLength={50} autoComplete="new-password" placeholder="Ketik ulang password" value={form.confirmPassword} onChange={update('confirmPassword')} className={inputClass} />
      </label>

      <label className="mt-3 block text-sm font-medium">
        Nomor HP <span className="font-normal text-neutral-500">(opsional)</span>
        <input type="tel" inputMode="numeric" maxLength={15} autoComplete="tel" placeholder="Contoh: 081234567890" value={form.phone} onChange={update('phone')} className={inputClass} />
      </label>

      {error && <p role="alert" className="mt-3 text-sm">{error}</p>}

      <button type="submit" disabled={isSubmitting} className="mt-5 w-full rounded-full bg-accent py-2 font-medium text-white disabled:opacity-50">
        {isSubmitting ? 'Memproses...' : 'Daftar'}
      </button>

      <p className="mt-4 text-center text-sm text-neutral-500">
        Sudah punya akun? <Link to="/masuk" className="font-medium text-accent">Masuk</Link>
      </p>
    </form>
  );
}
