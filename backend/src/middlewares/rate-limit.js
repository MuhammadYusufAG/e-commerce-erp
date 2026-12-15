import { rateLimit } from 'express-rate-limit';
import response from '../utils/response.js';

const limiter = (limit, message, options = {}) => rateLimit({
  // 15 menit
  windowMs: 15 * 60 * 1000,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => response(res, 429, message, null),
  ...options,
});

// hanya login yang gagal yang dihitung
export const loginLimiter = limiter(5, 'Terlalu banyak percobaan login, coba lagi 15 menit lagi', {
  skipSuccessfulRequests: true,
});

// hanya pendaftaran yang berhasil yang dihitung
export const registerLimiter = limiter(10, 'Terlalu banyak pendaftaran, coba lagi nanti', {
  skipFailedRequests: true,
});
