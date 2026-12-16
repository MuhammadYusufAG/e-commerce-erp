import { Router } from 'express';
import {
  getTestimonials, getMyTestimonial, saveMyTestimonial, getAllTestimonials, publishTestimonial,
} from '../controllers/testimonial-controller.js';
import { saveTestimonialSchema, publishTestimonialSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import authorize from '../../../middlewares/authorize.js';

const router = Router();
const csOnly = [authenticateToken, authorize('cs')];

router.get('/testimonials', getTestimonials);
router.get('/testimonials/me', authenticateToken, getMyTestimonial);
router.put('/testimonials/me', authenticateToken, validate(saveTestimonialSchema), saveMyTestimonial);
router.get('/admin/testimonials', csOnly, getAllTestimonials);
router.patch('/admin/testimonials/:id', csOnly, validate(publishTestimonialSchema), publishTestimonial);

export default router;
