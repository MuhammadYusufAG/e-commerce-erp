import { Router } from 'express';
import {
  getLeads, createLead, updateLead, deleteLead,
  getLeadInteractions, getCustomerInteractions, createInteraction,
} from '../controllers/crm-controller.js';
import { createLeadSchema, updateLeadSchema, createInteractionSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const csOnly = [authenticateToken, authorize('cs')];

router.get('/admin/leads', csOnly, getLeads);
router.post('/admin/leads', csOnly, validate(createLeadSchema), createLead);
router.patch('/admin/leads/:id', csOnly, validate(updateLeadSchema), updateLead);
router.delete('/admin/leads/:id', csOnly, deleteLead);
router.get('/admin/leads/:id/interactions', csOnly, getLeadInteractions);
router.get('/admin/customers/:id/interactions', csOnly, getCustomerInteractions);
router.post('/admin/interactions', csOnly, validate(createInteractionSchema), createInteraction);

export default router;
