import { Router } from 'express';
import { registerSchema, updateProfileSchema, updatePasswordSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import { register, getProfile, updateProfile, updatePassword } from '../controllers/user-controller.js';
import authenticateToken from '../../../middlewares/auth.js';

const router = Router();

router.post('/users', validate(registerSchema), register);
router.get('/users', authenticateToken, getProfile);
router.patch('/users', authenticateToken, validate(updateProfileSchema), updateProfile);
router.patch('/users/password', authenticateToken, validate(updatePasswordSchema), updatePassword);

export default router;
