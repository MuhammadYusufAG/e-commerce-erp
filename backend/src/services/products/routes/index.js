import { Router } from 'express';
import {
  getProducts, getProduct, createProduct, updateProduct, createVariant, createImage,
  getAllProducts, deleteImage, deleteProduct,
} from '../controllers/product-controller.js';
import {
  createProductSchema, updateProductSchema, createVariantSchema, createImageSchema,
} from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';
import uploadImage from '../../../middlewares/upload.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('super_admin', 'admin_gudang')];

router.get('/products', getProducts);
router.get('/products/:slug', getProduct);
router.post('/products', adminOnly, validate(createProductSchema), createProduct);
router.patch('/products/:id', adminOnly, validate(updateProductSchema), updateProduct);
router.post('/products/:id/variants', adminOnly, validate(createVariantSchema), createVariant);
router.post('/products/:id/images', adminOnly, uploadImage, validate(createImageSchema), createImage);
// hapus permanen hanya super admin; admin gudang cukup menyembunyikan
router.delete('/products/:id', authenticateToken, authorize('super_admin'), deleteProduct);
router.delete('/products/:id/images/:imageId', adminOnly, deleteImage);
router.get('/admin/products', adminOnly, getAllProducts);

export default router;
