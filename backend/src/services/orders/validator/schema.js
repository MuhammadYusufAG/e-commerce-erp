import { z } from 'zod';

export const createOrderSchema = z.strictObject({
  addressId: z.uuid('Alamat tidak valid'),
  shippingMethodId: z.uuid('Metode pengiriman tidak valid'),
  paymentMethod: z.enum(['cod', 'qris'], 'Metode pembayaran harus cod atau qris'),
});

export const updateOrderStatusSchema = z.strictObject({
  status: z.enum(['dikirim', 'selesai', 'dibatalkan'], 'Status harus dikirim, selesai, atau dibatalkan'),
  trackingNumber: z.string().trim()
    .min(5, 'Nomor resi minimal 5 karakter')
    .max(40, 'Nomor resi maksimal 40 karakter')
    .optional(),
});
