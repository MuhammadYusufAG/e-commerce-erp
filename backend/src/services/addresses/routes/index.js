import { Router } from 'express';
import { getAddresses, createAddress, updateAddress, deleteAddress } from '../controllers/address-controller.js';
import { createAddressSchema, updateAddressSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';

const router = Router();

router.get('/addresses', authenticateToken, getAddresses);
router.post('/addresses', authenticateToken, validate(createAddressSchema), createAddress);
router.patch('/addresses/:id', authenticateToken, validate(updateAddressSchema), updateAddress);
router.delete('/addresses/:id', authenticateToken, deleteAddress);

export default router;
