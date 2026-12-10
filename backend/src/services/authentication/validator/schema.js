import { z } from 'zod';

export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email('Format email tidak valid')),
  password: z.string().min(1, 'Password wajib diisi').max(50, 'Password maksimal 50 karakter'),
});

export const refreshTokenSchema = z.strictObject({
  refreshToken: z.string().min(1, 'Refresh token wajib diisi'),
});
