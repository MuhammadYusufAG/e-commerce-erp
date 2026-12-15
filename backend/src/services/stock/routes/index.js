import { Router } from 'express';
import { getStock, getLowStock, getMovements, adjustStock } from '../controllers/stock-controller.js';
import { adjustStockSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('super_admin', 'admin_gudang')];

router.get('/admin/stock', adminOnly, getStock);
router.get('/admin/stock/low', adminOnly, getLowStock);
router.get('/admin/stock/movements', adminOnly, getMovements);
router.post('/admin/stock/movements', adminOnly, validate(adjustStockSchema), adjustStock);

export default router;
