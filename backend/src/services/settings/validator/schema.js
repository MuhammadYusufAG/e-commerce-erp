import { z } from 'zod';

const text = (label, min, max) => z.string(`${label} wajib diisi`).trim()
  .min(min, `${label} minimal ${min} karakter`)
  .max(max, `${label} maksimal ${max} karakter`);

export const storeSchema = z.strictObject({
  address: text('Alamat', 10, 255),
  mapQuery: text('Titik peta', 3, 255),
  hours: text('Jam buka', 3, 100),
  phone: z.string('Nomor WhatsApp wajib diisi').trim()
    .regex(/^\+?[0-9 -]+$/, 'Nomor hanya boleh angka, spasi, -, dan diawali +')
    .refine((value) => {
      const digits = value.replace(/\D/g, '').length;
      return digits >= 10 && digits <= 15;
    }, 'Nomor harus 10 sampai 15 angka'),
});
