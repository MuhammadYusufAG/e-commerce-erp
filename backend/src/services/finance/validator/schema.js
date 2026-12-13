import { z } from 'zod';

export const periodSchema = z.strictObject({
  from: z.iso.date('Tanggal awal harus format YYYY-MM-DD').optional(),
  to: z.iso.date('Tanggal akhir harus format YYYY-MM-DD').optional(),
});

export const createEntrySchema = z.strictObject({
  type: z.enum(['pemasukan', 'pengeluaran'], 'Jenis harus pemasukan atau pengeluaran'),
  category: z.string('Kategori wajib diisi').trim()
    .min(3, 'Kategori minimal 3 karakter')
    .max(50, 'Kategori maksimal 50 karakter'),
  amount: z.int('Jumlah harus bilangan bulat')
    .min(1, 'Jumlah minimal 1')
    .max(1_000_000_000, 'Jumlah maksimal Rp1.000.000.000'),
  note: z.string().trim()
    .min(3, 'Catatan minimal 3 karakter')
    .max(500, 'Catatan maksimal 500 karakter')
    .optional(),
  entryDate: z.iso.date('Tanggal harus format YYYY-MM-DD').optional(),
});
