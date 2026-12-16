import { Router } from 'express';
import authentications from '../services/authentication/routes/index.js';
import users from '../services/users/routes/index.js';
import categories from '../services/categories/routes/index.js';
import products from '../services/products/routes/index.js';
import carts from '../services/carts/routes/index.js';
import addresses from '../services/addresses/routes/index.js';
import orders from '../services/orders/routes/index.js';
import payments from '../services/payments/routes/index.js';
import stock from '../services/stock/routes/index.js';
import finance from '../services/finance/routes/index.js';
import admin from '../services/admin/routes/index.js';
import dashboard from '../services/dashboard/routes/index.js';
import settings from '../services/settings/routes/index.js';
import shipping from '../services/shipping/routes/index.js';
import returns from '../services/returns/routes/index.js';
import testimonials from '../services/testimonials/routes/index.js';

const router = Router();

router.use('/', authentications);
router.use('/', users);
router.use('/', categories);
router.use('/', products);
router.use('/', carts);
router.use('/', addresses);
router.use('/', orders);
router.use('/', payments);
router.use('/', stock);
router.use('/', finance);
router.use('/', admin);
router.use('/', dashboard);
router.use('/', settings);
router.use('/', shipping);
router.use('/', returns);
router.use('/', testimonials);

export default router;
