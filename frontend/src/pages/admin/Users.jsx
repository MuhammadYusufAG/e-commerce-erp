import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import RequiredMark from '../../components/RequiredMark.jsx';

// Nama peran mengikuti database; label dan penjelasan untuk admin
const ROLES = [
  ['super_admin', 'Super admin', 'Akun admin dan pengaturan toko'],
  ['admin_gudang', 'Admin gudang', 'Pesanan, retur, pengiriman, stok, produk'],
  ['admin_keuangan', 'Admin keuangan', 'Pembayaran, keuangan, pengembalian dana'],
  ['cs', 'Customer service', 'Melihat pelanggan, pesanan, dan retur'],
];

const roleLabel = (role) => ROLES.find(([key]) => key === role)?.[1] ?? role;

const FILTERS = [
  ['semua', 'Semua'],
  ['aktif', 'Aktif'],
  ['nonaktif', 'Nonaktif'],
];

const matches = (user, filter) => {
  if (filter === 'aktif') return user.is_active;
  if (filter === 'nonaktif') return !user.is_active;
  return true;
};

const input = 'mt-1 block w-full rounded-xl border border-[#EDEDED] bg-white px-3 py-2 text-sm font-normal';
const EMPTY_ADMIN = {
  name: '', email: '', password: '', phone: '', role: 'admin_gudang',
};

// Form tambah akun admin baru
function AdminForm({ onSaved, onCancel }) {
  const { authApi } = useAuth();
  const [form, setForm] = useState(EMPTY_ADMIN);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      const { phone, ...rest } = form;
      const data = await authApi('/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...rest, ...(phone.trim() && { phone: phone.trim() }) }),
      });
      onSaved(data.user);
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-2">
      <label className="text-sm font-medium">
        Nama<RequiredMark />
        <input required minLength={3} maxLength={50} value={form.name} onChange={set('name')} placeholder="Contoh: Sari Wulandari" className={input} />
      </label>
      <label className="text-sm font-medium">
        Email<RequiredMark />
        <input type="email" required maxLength={100} autoComplete="off" value={form.email} onChange={set('email')} placeholder="Contoh: sari@toko.com" className={input} />
      </label>
      <label className="text-sm font-medium">
        Password awal<RequiredMark />
        <input type="password" required minLength={8} maxLength={50} autoComplete="new-password" value={form.password} onChange={set('password')} placeholder="Minimal 8, huruf dan angka" className={input} />
      </label>
      <label className="text-sm font-medium">
        Nomor telepon
        <input type="tel" value={form.phone} onChange={set('phone')} placeholder="Contoh: 081234567890" className={input} />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Peran<RequiredMark />
        <select value={form.role} onChange={set('role')} className={input}>
          {ROLES.map(([key, label, note]) => <option key={key} value={key}>{label} ({note})</option>)}
        </select>
      </label>

      <p className="text-xs text-[#6B6B6B] sm:col-span-2">
        Berikan email dan password awal ini kepada orangnya, dan minta ia menjaganya.
      </p>
      {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</p>}

      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={isSaving} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
          {isSaving ? 'Menyimpan...' : 'Simpan admin'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">Batal</button>
      </div>
    </form>
  );
}

// Satu baris pengguna. Perubahan baru dikirim setelah tombol Simpan dan konfirmasi.
function UserRow({ account, isSelf, onSave, isBusy }) {
  const [role, setRole] = useState(account.role);
  const [confirming, setConfirming] = useState(null); // 'role' | 'nonaktif' | 'aktif' | null
  const roleChanged = role !== account.role;

  const confirmText = {
    role: `Ubah peran ${account.name} menjadi ${roleLabel(role)}?`,
    nonaktif: `Nonaktifkan ${account.name}? Ia tidak bisa masuk lagi sampai diaktifkan.`,
    aktif: `Aktifkan kembali ${account.name}?`,
  }[confirming];

  const save = async () => {
    const body = confirming === 'role' ? { role } : { isActive: confirming === 'aktif' };
    const ok = await onSave(account.id, body);
    if (ok) setConfirming(null);
  };

  return (
    <li className={`rounded-3xl bg-white p-5 ${account.is_active ? '' : 'opacity-70'}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {account.name}
            {isSelf && <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">Kamu</span>}
          </p>
          <p className="truncate text-sm text-[#6B6B6B]">{account.email}{account.phone ? ` · ${account.phone}` : ''}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${account.is_active ? 'bg-green-100 text-green-800' : 'bg-neutral-200 text-neutral-600'}`}>
          {account.is_active ? 'Aktif' : 'Nonaktif'}
        </span>
      </div>

      {isSelf
        ? <p className="mt-3 text-sm text-[#6B6B6B]">Peran: <span className="font-medium text-[#171717]">{roleLabel(account.role)}</span> · akun sendiri tidak bisa diubah di sini</p>
        : confirming
          ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium">{confirmText}</p>
              <button
                type="button"
                disabled={isBusy}
                onClick={save}
                className={`rounded-full px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${confirming === 'nonaktif' ? 'bg-red-600' : 'bg-accent'}`}
              >
                {isBusy ? 'Menyimpan...' : 'Ya'}
              </button>
              <button type="button" disabled={isBusy} onClick={() => setConfirming(null)} className="rounded-full px-4 py-2 text-sm hover:bg-[#F3F3F3]">
                Batal
              </button>
            </div>
          )
          : (
            <div className="mt-4 flex flex-wrap items-end gap-2">
              <label className="text-sm font-medium">
                Peran
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="mt-1 block rounded-xl border border-[#EDEDED] bg-white px-3 py-2 font-normal"
                >
                  {ROLES.map(([key, label, note]) => (
                    <option key={key} value={key}>{label} ({note})</option>
                  ))}
                </select>
              </label>
              {roleChanged && (
                <button type="button" onClick={() => setConfirming('role')} className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white">
                  Simpan peran
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirming(account.is_active ? 'nonaktif' : 'aktif')}
                className={account.is_active
                  ? 'rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50'
                  : 'rounded-full border border-[#EDEDED] px-4 py-2 text-sm font-medium hover:bg-[#F3F3F3]'}
              >
                {account.is_active ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
            </div>
          )}
    </li>
  );
}

export default function Users() {
  const { user, authApi } = useAuth();
  const [users, setUsers] = useState(null);
  const [filter, setFilter] = useState('semua');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  const load = useCallback(() => authApi('/admin/users')
    .then((data) => setUsers(data.users))
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (id, body) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      const data = await authApi(`/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setNotice(body.role
        ? `${data.user.name} sekarang ${roleLabel(data.user.role)}. Ia perlu keluar lalu masuk lagi agar menunya berubah.`
        : `${data.user.name} ${data.user.is_active ? 'diaktifkan kembali' : 'dinonaktifkan'}.`);
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const keyword = search.trim().toLowerCase();
  const shown = (users ?? [])
    .filter((account) => matches(account, filter))
    .filter((account) => !keyword
      || account.name.toLowerCase().includes(keyword)
      || account.email.toLowerCase().includes(keyword));

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Admin & hak akses</h1>
          <p className="text-sm text-[#6B6B6B]">Tambah akun admin, atur perannya, atau nonaktifkan</p>
        </div>
        {!isAdding && (
          <button type="button" onClick={() => { setIsAdding(true); setNotice(''); }} className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white">
            + Tambah admin
          </button>
        )}
      </div>

      {isAdding && (
        <AdminForm
          onCancel={() => setIsAdding(false)}
          onSaved={(account) => {
            setIsAdding(false);
            setNotice(`${account.name} ditambahkan sebagai ${roleLabel(account.role)}.`);
            load();
          }}
        />
      )}

      {users && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Saring pengguna" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {FILTERS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className="shrink-0 rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
              >
                {label} <span className="opacity-70">({users.filter((account) => matches(account, key)).length})</span>
              </button>
            ))}
          </div>
          <label className="w-full sm:ml-auto sm:w-64">
            <span className="sr-only">Cari nama atau email</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama atau email"
              className="w-full rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm"
            />
          </label>
        </div>
      )}

      {notice && <p role="status" className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!users && !error && (
        <div role="status" className="mt-6 h-48 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat pengguna...</span>
        </div>
      )}

      {users && shown.length === 0 && (
        <p className="mt-10 text-center text-sm text-[#6B6B6B]">Tidak ada akun yang cocok.</p>
      )}

      {shown.length > 0 && (
        <ul className="mt-4 space-y-3">
          {shown.map((account) => (
            // key ikut peran, supaya pilihan di dropdown kembali sesuai data setelah disimpan
            <UserRow
              key={`${account.id}-${account.role}`}
              account={account}
              isSelf={account.id === user.id}
              onSave={save}
              isBusy={busyId === account.id}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
