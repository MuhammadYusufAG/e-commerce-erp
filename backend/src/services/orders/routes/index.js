import { Router } from 'express';
import { getShippingMethods, createOrder, getOrders, getOrder, getOrderQris } from '../controllers/order-controller.js';
import { createOrderSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';

const router = Router();

router.get('/shipping-methods', getShippingMethods);
router.post('/orders', authenticateToken, validate(createOrderSchema), createOrder);
router.get('/orders', authenticateToken, getOrders);
router.get('/orders/:id', authenticateToken, getOrder);
router.get('/orders/:id/qris', authenticateToken, getOrderQris);


export default router;
