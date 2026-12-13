import { Router } from 'express';
import { getSummary, getEntries, createEntry } from '../controllers/finance-controller.js';
import { createEntrySchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const adminOnly = [authenticateToken, authorize('super_admin', 'admin_keuangan')];

router.get('/admin/finance/summary', adminOnly, getSummary);
router.get('/admin/finance/entries', adminOnly, getEntries);
router.post('/admin/finance/entries', adminOnly, validate(createEntrySchema), createEntry);

export default router;
