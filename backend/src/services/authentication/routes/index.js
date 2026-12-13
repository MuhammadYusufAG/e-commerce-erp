import { Router } from 'express';
import { loginSchema, refreshTokenSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import { login, refreshToken, logout } from '../controllers/authentication-controller.js';
import authenticateToken from '../../../middlewares/auth.js';
import { loginLimiter } from '../../../middlewares/rate-limit.js';

const router = Router();

router.post('/authentications', loginLimiter, validate(loginSchema), login);
router.put('/authentications', validate(refreshTokenSchema), refreshToken);
router.delete('/authentications', authenticateToken, validate(refreshTokenSchema), logout);

export default router;
