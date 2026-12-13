import { z } from 'zod';

export const updateUserSchema = z.strictObject({
  role: z.enum(['pelanggan', 'super_admin', 'admin_gudang', 'admin_keuangan', 'cs'], 'Peran tidak dikenal')
    .optional(),
  isActive: z.boolean('isActive harus true atau false').optional(),
}).refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');
