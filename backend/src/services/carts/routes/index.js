import { Router } from 'express';
import { getCart, addCartItem, updateCartItem, deleteCartItem } from '../controllers/cart-controller.js';
import { addCartItemSchema, updateCartItemSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';

const router = Router();

router.get('/carts', authenticateToken, getCart);
router.post('/carts', authenticateToken, validate(addCartItemSchema), addCartItem);
router.patch('/carts/:id', authenticateToken, validate(updateCartItemSchema), updateCartItem);
router.delete('/carts/:id', authenticateToken, deleteCartItem);

export default router;
