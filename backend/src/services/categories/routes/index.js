import { Router } from 'express';
import {
  getCategories, getAllCategories, createCategory, updateCategory,
} from '../controllers/category-controller.js';
import { createCategorySchema, updateCategorySchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('admin_gudang')];

router.get('/categories', getCategories);
router.get('/admin/categories', adminOnly, getAllCategories);
router.post('/categories', adminOnly, validate(createCategorySchema), createCategory);
router.patch('/categories/:id', adminOnly, validate(updateCategorySchema), updateCategory);

export default router;
