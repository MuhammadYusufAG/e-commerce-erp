import { z } from 'zod';

export const adjustStockSchema = z.strictObject({
  variantId: z.uuid('Varian tidak valid'),
  type: z.enum(['masuk', 'keluar'], 'Jenis harus masuk atau keluar'),
  qty: z.int('Jumlah harus bilangan bulat')
    .min(1, 'Jumlah minimal 1')
    .max(100_000, 'Jumlah maksimal 100.000'),
  unitCost: z.int('Harga beli harus bilangan bulat')
    .min(0, 'Harga beli tidak boleh minus')
    .max(100_000_000, 'Harga beli maksimal Rp100.000.000')
    .optional(),
  note: z.string().trim()
    .min(3, 'Catatan minimal 3 karakter')
    .max(500, 'Catatan maksimal 500 karakter')
    .optional(),
});
