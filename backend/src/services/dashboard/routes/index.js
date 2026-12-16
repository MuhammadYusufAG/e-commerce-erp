import { Router } from 'express';
import { getDashboard } from '../controllers/dashboard-controller.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();

// semua peran admin boleh melihat ringkasan; pelanggan tidak
router.get('/admin/dashboard', authenticateToken, authorize('super_admin', 'admin_gudang', 'admin_keuangan', 'cs'), getDashboard);

export default router;
