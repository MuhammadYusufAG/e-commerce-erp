import { Router } from 'express';
import { getOrderReturns, createReturn, getAllReturns, updateReturnStatus } from '../controllers/return-controller.js';
import { createReturnSchema, updateReturnSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';
import uploadImage from '../../../middlewares/upload.js';

const router = Router();
// super admin tidak ikut operasional; yang lain boleh melihat; yang boleh memutuskan diperiksa lagi di controller
const canView = [authenticateToken, authorize('admin_gudang', 'admin_keuangan', 'cs')];
const canDecide = [authenticateToken, authorize('admin_gudang', 'admin_keuangan')];

router.get('/orders/:id/returns', authenticateToken, getOrderReturns);
// uploadImage harus sebelum validate, karena dialah yang membaca isi FormData
router.post('/orders/:id/returns', authenticateToken, uploadImage, validate(createReturnSchema), createReturn);
router.get('/admin/returns', canView, getAllReturns);
router.patch('/admin/returns/:id', canDecide, validate(updateReturnSchema), updateReturnStatus);

export default router;
