import { z } from 'zod';

export const pageViewSchema = z.strictObject({
  visitorId: z.uuid('visitorId tidak valid'),
  // hanya alamat halaman, tanpa query supaya tidak ada data pribadi yang ikut tersimpan
  path: z.string('path wajib diisi')
    .max(200, 'path terlalu panjang')
    .regex(/^\/[A-Za-z0-9\-_/:.%]*$/, 'path tidak valid'),
});
