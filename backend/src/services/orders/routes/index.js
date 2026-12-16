import { Router } from 'express';
import { getShippingMethods, createOrder, getOrders, getOrder, getOrderQris, getAllOrders, updateOrderStatus } from '../controllers/order-controller.js';
import { createOrderSchema, updateOrderStatusSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();

router.get('/shipping-methods', getShippingMethods);
router.post('/orders', authenticateToken, validate(createOrderSchema), createOrder);
router.get('/orders', authenticateToken, getOrders);
router.get('/orders/:id', authenticateToken, getOrder);
router.get('/orders/:id/qris', authenticateToken, getOrderQris);

const adminOnly = [authenticateToken, authorize('super_admin', 'admin_gudang')];

// cs hanya boleh melihat, untuk membantu pelanggan
router.get('/admin/orders', authenticateToken, authorize('super_admin', 'admin_gudang', 'cs'), getAllOrders);
router.patch('/admin/orders/:id/status', adminOnly, validate(updateOrderStatusSchema), updateOrderStatus);

export default router;
