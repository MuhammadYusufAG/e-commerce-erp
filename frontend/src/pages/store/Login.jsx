import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../auth/auth-context.js';
import RequiredMark from '../../components/RequiredMark.jsx';
import { FormSkeleton } from '../../components/Skeleton.jsx';

const inputClass = 'mt-1 w-full rounded-xl border border-neutral-200 bg-white px-4 py-2';

export default function Login() {
  const { user, isLoading, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  // pesan dari halaman lain, contohnya setelah ganti password
  const notice = useLocation().state?.notice;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const profile = await login(email, password);
      setPassword('');
      // admin langsung dibawa ke halaman admin, pelanggan tetap di toko
      if (profile.role !== 'pelanggan') {
        navigate('/admin', { replace: true });
        return;
      }
    } catch (err) {
      setError(err.message);
    }
    setIsSubmitting(false);
  };

  if (isLoading) return <FormSkeleton />;

  if (user) {
    return (
      <>
        <h1 className="text-3xl font-semibold">Halo, {user.name}</h1>
        <p className="mt-2 text-neutral-500">{user.email} ({user.role})</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {user.role !== 'pelanggan' && (
            <Link to="/admin" className="rounded-full bg-accent px-5 py-2 text-white">Buka halaman admin</Link>
          )}
          <Link to="/akun" className="rounded-full border border-[#EDEDED] bg-white px-5 py-2">Akun saya</Link>
          <button
            type="button"
            onClick={logout}
            className={user.role === 'pelanggan' ? 'rounded-full bg-accent px-5 py-2 text-white' : 'rounded-full border border-[#EDEDED] bg-white px-5 py-2'}
          >
            Keluar
          </button>
        </div>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm rounded-3xl bg-white p-6">
      <h1 className="text-2xl font-semibold">Masuk</h1>
      <p className="mt-1 text-xs text-neutral-500">Kolom bertanda <span className="text-red-600">*</span> wajib diisi</p>

      {notice && <p role="status" className="mt-3 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

      <label className="mt-4 block text-sm font-medium">
        Email<RequiredMark />
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </label>

      <label className="mt-3 block text-sm font-medium">
        Password<RequiredMark />
        <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
      </label>

      {error && <p role="alert" className="mt-3 text-sm">{error}</p>}

      <button type="submit" disabled={isSubmitting} className="mt-5 w-full rounded-full bg-accent py-2 font-medium text-white disabled:opacity-50">
        {isSubmitting ? 'Memproses...' : 'Masuk'}
      </button>

      <p className="mt-4 text-center text-sm text-neutral-500">
        Belum punya akun? <Link to="/daftar" className="font-medium text-accent">Daftar</Link>
      </p>
    </form>
  );
}
