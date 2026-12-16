import { z } from 'zod';

const name = z.string('Nama wajib diisi').trim()
  .min(3, 'Nama minimal 3 karakter')
  .max(50, 'Nama maksimal 50 karakter');

const email = z.string('Email wajib diisi').trim().toLowerCase()
  .max(100, 'Email maksimal 100 karakter')
  .pipe(z.email('Format email tidak valid'));

const password = z.string('Password wajib diisi')
  .min(8, 'Password minimal 8 karakter')
  .max(50, 'Password maksimal 50 karakter')
  .regex(/[A-Za-z]/, 'Password harus mengandung huruf')
  .regex(/[0-9]/, 'Password harus mengandung angka')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Password terlalu panjang');

const phone = z.string().trim()
  .regex(/^\+?[0-9]{10,15}$/, 'Nomor telepon harus 10 sampai 15 angka');

export const registerSchema = z.strictObject({
  name,
  email,
  password,
  phone: phone.optional(),
});

export const updateProfileSchema = z.strictObject({
  name: name.optional(),
  // teks kosong berarti nomor telepon dihapus
  phone: z.union([z.literal('').transform(() => null), phone], 'Nomor telepon harus 10 sampai 15 angka').optional(),
}).refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');

export const updatePasswordSchema = z.strictObject({
  oldPassword: z.string('Password lama wajib diisi').min(1, 'Password lama wajib diisi').max(50),
  newPassword: password,
});
