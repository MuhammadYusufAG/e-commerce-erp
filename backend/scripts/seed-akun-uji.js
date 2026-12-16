// Akun uji coba untuk mencoba hak akses admin. Hanya untuk pengembangan, jangan dipakai di toko sungguhan.
// Jalankan dari folder backend: node scripts/seed-akun-uji.js
// Aman dijalankan ulang: akun yang sudah ada dikembalikan ke peran, status aktif, dan password awalnya.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import supabase from '../src/utils/supabase.js';

// Password uji yang sama untuk semua akun, diisi sendiri di backend/.env (AKUN_UJI_PASSWORD).
// Jangan ditulis di sini: repo ini bisa dibaca orang lain, sedangkan akunnya berlaku di toko online juga.
const PASSWORD = process.env.AKUN_UJI_PASSWORD ?? '';
if (PASSWORD.length < 12 || !/[A-Za-z]/.test(PASSWORD) || !/[0-9]/.test(PASSWORD)) {
  throw new Error('Isi AKUN_UJI_PASSWORD di backend/.env: minimal 12 karakter, berisi huruf dan angka');
}

const ACCOUNTS = [
  { name: 'Uji Super Admin', email: 'super@uji.test', role: 'super_admin' },
  { name: 'Uji Keuangan', email: 'keuangan@uji.test', role: 'admin_keuangan' },
  { name: 'Uji Gudang', email: 'gudang@uji.test', role: 'admin_gudang' },
  { name: 'Uji CS', email: 'cs@uji.test', role: 'cs' },
  { name: 'Uji Pelanggan', email: 'pelanggan@uji.test', role: 'pelanggan' },
];

const passwordHash = await bcrypt.hash(PASSWORD, 10);

const { data, error } = await supabase
  .from('users')
  .upsert(
    ACCOUNTS.map((account) => ({ ...account, 'password_hash': passwordHash, 'is_active': true })),
    { onConflict: 'email' },
  )
  .select('email, role');

if (error) throw new Error(`akun uji: ${error.message}`);

console.log(`Selesai: ${data.length} akun uji, password ada di backend/.env (AKUN_UJI_PASSWORD)`);
data.forEach((account) => console.log(`- ${account.email} (${account.role})`));
