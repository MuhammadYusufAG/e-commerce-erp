// Akun uji coba untuk mencoba hak akses admin. Hanya untuk pengembangan, jangan dipakai di toko sungguhan.
// Jalankan dari folder backend: node scripts/seed-akun-uji.js
// Aman dijalankan ulang: akun yang sudah ada dikembalikan ke peran, status aktif, dan password awalnya.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import supabase from '../src/utils/supabase.js';

// Password uji yang sama untuk semua akun; memenuhi aturan daftar (huruf + angka, minimal 8)
const PASSWORD = 'UjiCoba123';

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

console.log(`Selesai: ${data.length} akun uji, password semua: ${PASSWORD}`);
data.forEach((account) => console.log(`- ${account.email} (${account.role})`));
