import { z } from 'zod';

// dikirim sebagai FormData (ada foto), jadi angka datang sebagai teks
export const createReturnSchema = z.strictObject({
  orderItemId: z.uuid('Barang tidak valid'),
  type: z.enum(['retur', 'tukar'], 'Jenis harus retur atau tukar'),
  exchangeVariantId: z.uuid('Pilih ukuran atau warna pengganti').optional(),
  qty: z.coerce.number('Jumlah harus angka').int('Jumlah harus bilangan bulat')
    .min(1, 'Jumlah minimal 1')
    .max(100, 'Jumlah maksimal 100'),
  reason: z.string().trim()
    .min(10, 'Alasan minimal 10 karakter')
    .max(500, 'Alasan maksimal 500 karakter'),
});

export const updateReturnSchema = z.strictObject({
  status: z.enum(['disetujui', 'ditolak', 'selesai'], 'Status harus disetujui, ditolak, atau selesai'),
  restock: z.boolean().default(false),
  note: z.string().trim()
    .min(3, 'Catatan minimal 3 karakter')
    .max(500, 'Catatan maksimal 500 karakter')
    .optional(),
}).refine((data) => data.status !== 'ditolak' || data.note, 'Isi alasan penolakan');
