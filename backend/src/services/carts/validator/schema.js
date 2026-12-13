import { z } from 'zod';

const qty = z.int('Jumlah harus bilangan bulat')
  .min(1, 'Jumlah minimal 1')
  .max(100, 'Jumlah maksimal 100');

export const addCartItemSchema = z.strictObject({
  variantId: z.uuid('Varian tidak valid'),
  qty,
});

export const updateCartItemSchema = z.strictObject({
  qty,
});
