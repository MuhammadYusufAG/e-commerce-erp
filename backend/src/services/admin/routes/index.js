import { Router } from 'express';
import { getUsers, createAdmin, updateUser, getCustomers, getCustomerOrders } from '../controllers/admin-controller.js';
import { createAdminSchema, updateUserSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const superAdmin = [authenticateToken, authorize('super_admin')];
const customerService = [authenticateToken, authorize('super_admin', 'cs')];

router.get('/admin/users', superAdmin, getUsers);
router.post('/admin/users', superAdmin, validate(createAdminSchema), createAdmin);
router.patch('/admin/users/:id', superAdmin, validate(updateUserSchema), updateUser);
router.get('/admin/customers', customerService, getCustomers);
router.get('/admin/customers/:id/orders', customerService, getCustomerOrders);

export default router;
