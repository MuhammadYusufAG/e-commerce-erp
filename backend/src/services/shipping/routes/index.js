import { Router } from 'express';
import {
  getMethods, createMethod, updateMethod, deleteMethod,
} from '../controllers/shipping-controller.js';
import { createMethodSchema, updateMethodSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('super_admin', 'admin_gudang')];

router.get('/admin/shipping-methods', adminOnly, getMethods);
router.post('/admin/shipping-methods', adminOnly, validate(createMethodSchema), createMethod);
router.patch('/admin/shipping-methods/:id', adminOnly, validate(updateMethodSchema), updateMethod);
// hapus permanen hanya super admin; admin gudang cukup menonaktifkan
router.delete('/admin/shipping-methods/:id', authenticateToken, authorize('super_admin'), deleteMethod);

export default router;
