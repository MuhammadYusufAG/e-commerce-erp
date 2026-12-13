import { Router } from 'express';
import { uploadProof, getPendingPayments, verifyPayment } from '../controllers/payment-controller.js';
import { verifyPaymentSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';
import uploadImage from '../../../middlewares/upload.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('super_admin', 'admin_keuangan')];

router.post('/orders/:id/payment-proof', authenticateToken, uploadImage, uploadProof);
router.get('/payments', adminOnly, getPendingPayments);
router.patch('/payments/:id', adminOnly, validate(verifyPaymentSchema), verifyPayment);

export default router;
