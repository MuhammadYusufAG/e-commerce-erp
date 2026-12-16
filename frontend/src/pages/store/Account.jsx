import { useState } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../../auth/auth-context.js';
import RequiredMark from '../../components/RequiredMark.jsx';
import { FormSkeleton } from '../../components/Skeleton.jsx';

const input = 'mt-1 block w-full rounded-xl border border-neutral-200 bg-white px-4 py-2 font-normal';
const button = 'rounded-full bg-accent px-6 py-2 text-sm font-medium text-white disabled:opacity-50';

function ProfileForm({ user }) {
  const { updateProfile } = useAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setError('');
    setNotice('');
    try {
      await updateProfile({ name, phone });
      setNotice('Profil disimpan.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-3xl bg-white p-6">
      <h2 className="font-semibold">Profil</h2>
      <label className="block text-sm font-medium">
        Email
        <input type="email" readOnly value={user.email} className={`${input} bg-[#F3F3F3] text-[#6B6B6B]`} />
        <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">Email dipakai untuk masuk dan tidak bisa diubah</span>
      </label>
      <label className="block text-sm font-medium">
        Nama<RequiredMark />
        <input required minLength={3} maxLength={50} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={input} />
      </label>
      <label className="block text-sm font-medium">
        Nomor telepon
        <input type="tel" inputMode="numeric" maxLength={16} autoComplete="tel" placeholder="Contoh: 081234567890" value={phone} onChange={(event) => setPhone(event.target.value)} className={input} />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {notice && <p role="status" className="text-sm text-green-700">{notice}</p>}
      <button type="submit" disabled={isBusy} className={button}>{isBusy ? 'Menyimpan...' : 'Simpan profil'}</button>
    </form>
  );
}

function PasswordForm({ onChanged }) {
  const { authApi } = useAuth();
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setError('Konfirmasi password tidak sama');
      return;
    }
    setIsBusy(true);
    setError('');
    try {
      await authApi('/users/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword: form.oldPassword, newPassword: form.newPassword }),
      });
      await onChanged();
    } catch (err) {
      setError(err.message);
      setIsBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-3xl bg-white p-6">
      <h2 className="font-semibold">Ganti password</h2>
      <p className="text-xs text-[#6B6B6B]">Setelah diganti, kamu diminta masuk lagi.</p>
      <label className="block text-sm font-medium">
        Password lama<RequiredMark />
        <input type="password" required maxLength={50} autoComplete="current-password" value={form.oldPassword} onChange={set('oldPassword')} className={input} />
      </label>
      <label className="block text-sm font-medium">
        Password baru<RequiredMark />
        <input type="password" required minLength={8} maxLength={50} autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} className={input} />
        <span className="mt-1 block text-xs font-normal text-[#6B6B6B]">Minimal 8 karakter, berisi huruf dan angka</span>
      </label>
      <label className="block text-sm font-medium">
        Ulangi password baru<RequiredMark />
        <input type="password" required minLength={8} maxLength={50} autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} className={input} />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={isBusy} className={button}>{isBusy ? 'Menyimpan...' : 'Ganti password'}</button>
    </form>
  );
}

export default function Account() {
  const { user, isLoading, logout } = useAuth();
  // diisi sebelum keluar, supaya halaman Masuk bisa menjelaskan kenapa harus masuk lagi
  const [notice, setNotice] = useState('');

  if (isLoading) return <FormSkeleton />;
  if (!user) return <Navigate to="/masuk" replace state={{ notice }} />;

  const handleChanged = async () => {
    setNotice('Password berhasil diganti. Silakan masuk dengan password baru.');
    // server sudah mencabut semua sesi, di sini tinggal membersihkan browser
    await logout();
  };

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl font-semibold">Akun saya</h1>
      <ProfileForm user={user} />
      <PasswordForm onChanged={handleChanged} />
      <button type="button" onClick={logout} className="rounded-full border border-[#EDEDED] bg-white px-6 py-2 text-sm font-medium">
        Keluar
      </button>
    </div>
  );
}
