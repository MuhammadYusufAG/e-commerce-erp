import { z } from 'zod';

export const createOrderSchema = z.strictObject({
  addressId: z.uuid('Alamat tidak valid'),
  shippingMethodId: z.uuid('Metode pengiriman tidak valid'),
  paymentMethod: z.enum(['cod', 'qris'], 'Metode pembayaran harus cod atau qris'),
});
