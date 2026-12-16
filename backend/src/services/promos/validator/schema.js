import { z } from 'zod';

const fields = {
  title: z.string('Judul promo wajib diisi').trim()
    .min(5, 'Judul promo minimal 5 karakter')
    .max(150, 'Judul promo maksimal 150 karakter'),
  discountPercent: z.number('Diskon wajib diisi').int('Diskon harus bilangan bulat')
    .min(1, 'Diskon minimal 1%')
    .max(90, 'Diskon maksimal 90%'),
  // keduanya kosong berarti berlaku untuk semua produk
  productId: z.uuid('Produk tidak valid').nullable(),
  categoryId: z.uuid('Kategori tidak valid').nullable(),
  startsAt: z.iso.datetime({ offset: true, error: 'Tanggal mulai tidak valid' }),
  endsAt: z.iso.datetime({ offset: true, error: 'Tanggal selesai tidak valid' }),
};

const oneTarget = (data) => !(data.productId && data.categoryId);
const inOrder = (data) => !data.startsAt || !data.endsAt
  || new Date(data.endsAt) > new Date(data.startsAt);

export const createPromoSchema = z.strictObject(fields)
  .refine(oneTarget, 'Pilih produk atau kategori, jangan keduanya')
  .refine(inOrder, 'Tanggal selesai harus setelah tanggal mulai');

export const updatePromoSchema = z.strictObject({
  ...fields,
  isActive: z.boolean('isActive harus true atau false'),
}).partial()
  .refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah')
  .refine(oneTarget, 'Pilih produk atau kategori, jangan keduanya')
  .refine(inOrder, 'Tanggal selesai harus setelah tanggal mulai');
