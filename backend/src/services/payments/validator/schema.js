import { z } from 'zod';

export const verifyPaymentSchema = z.strictObject({
  status: z.enum(['lunas', 'ditolak'], 'Status harus lunas atau ditolak'),
});
