import { z } from 'zod';

const text = (label, min, max) => z.string(`${label} wajib diisi`).trim()
  .min(min, `${label} minimal ${min} karakter`)
  .max(max, `${label} maksimal ${max} karakter`);

const address = z.strictObject({
  recipient: text('Nama penerima', 3, 50),
  phone: z.string('Nomor telepon wajib diisi').trim()
    .regex(/^\+?[0-9]{10,15}$/, 'Nomor telepon harus 10 sampai 15 angka'),
  street: text('Alamat', 10, 255),
  city: text('Kota', 3, 100),
  province: text('Provinsi', 3, 100),
  postalCode: z.string('Kode pos wajib diisi').trim()
    .regex(/^[0-9]{5}$/, 'Kode pos harus 5 angka'),
  isDefault: z.boolean().optional(),
});

export const createAddressSchema = address;

export const updateAddressSchema = address.partial()
  .refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');
