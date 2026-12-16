import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings-controller.js';
import { storeSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();

router.get('/settings', getSettings);
router.put('/admin/settings', authenticateToken, authorize('super_admin'), validate(storeSchema), updateSettings);

export default router;
