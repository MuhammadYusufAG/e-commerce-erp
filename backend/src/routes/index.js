import { Router } from 'express';
import authentications from '../services/authentication/routes/index.js';
import users from '../services/users/routes/index.js';
import categories from '../services/categories/routes/index.js';

const router = Router();

router.use('/', authentications);
router.use('/', users);
router.use('/', categories);


export default router;
