import { Router } from 'express';
import { getOrderReturns, createReturn, getAllReturns, updateReturnStatus } from '../controllers/return-controller.js';
import { createReturnSchema, updateReturnSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';
import uploadImage from '../../../middlewares/upload.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('super_admin', 'admin_gudang')];

router.get('/orders/:id/returns', authenticateToken, getOrderReturns);
// uploadImage harus sebelum validate, karena dialah yang membaca isi FormData
router.post('/orders/:id/returns', authenticateToken, uploadImage, validate(createReturnSchema), createReturn);
router.get('/admin/returns', adminOnly, getAllReturns);
router.patch('/admin/returns/:id', adminOnly, validate(updateReturnSchema), updateReturnStatus);

export default router;
