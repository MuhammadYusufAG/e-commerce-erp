import { z } from 'zod';

const method = z.strictObject({
  name: z.string('Nama layanan wajib diisi').trim()
    .min(3, 'Nama layanan minimal 3 karakter')
    .max(50, 'Nama layanan maksimal 50 karakter'),
  area: z.string('Wilayah wajib diisi').trim()
    .min(3, 'Wilayah minimal 3 karakter')
    .max(100, 'Wilayah maksimal 100 karakter'),
  cost: z.int('Ongkir harus bilangan bulat')
    .min(0, 'Ongkir tidak boleh minus')
    .max(1_000_000, 'Ongkir maksimal Rp1.000.000'),
});

export const createMethodSchema = method;

export const updateMethodSchema = method.partial()
  .extend({ isActive: z.boolean('isActive harus true atau false').optional() })
  .refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');
