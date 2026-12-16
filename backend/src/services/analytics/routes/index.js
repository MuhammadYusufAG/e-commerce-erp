import { Router } from 'express';
import { createPageView, getVisitorStats } from '../controllers/analytics-controller.js';
import { pageViewSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import { pageViewLimiter } from '../../../middlewares/rate-limit.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();

router.post('/page-views', pageViewLimiter, validate(pageViewSchema), createPageView);
router.get('/admin/analytics/visitors', authenticateToken, authorize('super_admin', 'admin_gudang', 'admin_keuangan', 'cs'), getVisitorStats);

export default router;
