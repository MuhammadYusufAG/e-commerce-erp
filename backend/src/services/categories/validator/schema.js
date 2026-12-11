import { z } from 'zod';

const name = z.string('Nama kategori wajib diisi').trim()
  .min(3, 'Nama kategori minimal 3 karakter')
  .max(50, 'Nama kategori maksimal 50 karakter')
  .regex(/[A-Za-z]/, 'Nama kategori harus mengandung huruf');

export const createCategorySchema = z.strictObject({
  name,
});

export const updateCategorySchema = z.strictObject({
  name: name.optional(),
  isActive: z.boolean('isActive harus true atau false').optional(),
}).refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');
