import { z } from 'zod';
import { registerSchema } from '../../users/validator/schema.js';

// halaman Pengguna hanya mengurus akun admin; akun pelanggan dibuat sendiri lewat halaman Daftar
const adminRole = z.enum(['super_admin', 'admin_gudang', 'admin_keuangan', 'cs'], 'Peran admin tidak dikenal');

export const createAdminSchema = registerSchema.extend({ role: adminRole });

export const updateUserSchema = z.strictObject({
  role: adminRole.optional(),
  isActive: z.boolean('isActive harus true atau false').optional(),
}).refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');
