import { Router } from 'express';
import { getCategories, createCategory, updateCategory } from '../controllers/category-controller.js';
import { createCategorySchema, updateCategorySchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('super_admin', 'admin_gudang')];

router.get('/categories', getCategories);
router.post('/categories', adminOnly, validate(createCategorySchema), createCategory);
router.patch('/categories/:id', adminOnly, validate(updateCategorySchema), updateCategory);

export default router;
