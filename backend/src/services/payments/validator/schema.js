import { z } from 'zod';

export const verifyPaymentSchema = z.discriminatedUnion('status', [
  z.strictObject({
    status: z.literal('lunas'),
    transactionRef: z.string().regex(/^(\d{10,40}|[0-9a-z]{8}(-[0-9a-z]{4}){3}-[0-9a-z]{12})$/, 'No. Transaksi tidak valid').optional(),
  }),
  z.strictObject({
    status: z.literal('ditolak'),
    reason: z.string('Alasan penolakan wajib diisi').trim()
      .min(3, 'Alasan minimal 3 karakter')
      .max(200, 'Alasan maksimal 200 karakter'),
  }),
], 'Status harus lunas atau ditolak');
