import { Router } from 'express';
import {
  getPromos, getAllPromos, createPromo, updatePromo, deletePromo,
} from '../controllers/promo-controller.js';
import { createPromoSchema, updatePromoSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('admin_gudang')];

router.get('/promos', getPromos);
router.get('/admin/promos', adminOnly, getAllPromos);
router.post('/admin/promos', adminOnly, validate(createPromoSchema), createPromo);
router.patch('/admin/promos/:id', adminOnly, validate(updatePromoSchema), updatePromo);
router.delete('/admin/promos/:id', adminOnly, deletePromo);

export default router;
