import { z } from 'zod';
import TestimonialRepository from '../repositories/testimonial-repositories.js';
import response from '../../../utils/response.js';
import AuthorizationError from '../../../exceptions/authorization-error.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const testimonialRepository = new TestimonialRepository();
const HOME_LIMIT = 6;

// halaman publik tidak menampilkan nama lengkap: "Rina Wulandari" menjadi "Rina W."
const shortName = (name = '') => {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length > 0 ? `${first} ${rest.at(-1)[0].toUpperCase()}.` : first;
};

export const getTestimonials = async (req, res) => {
  const rows = await testimonialRepository.getPublished(HOME_LIMIT);
  const testimonials = rows.map(({ user, ...item }) => ({ ...item, name: shortName(user?.name) }));

  return response(res, 200, 'Daftar testimoni', { testimonials });
};

export const getMyTestimonial = async (req, res) => {
  const [testimonial, canWrite] = await Promise.all([
    testimonialRepository.getByUserId(req.user.id),
    testimonialRepository.hasCompletedOrder(req.user.id),
  ]);

  return response(res, 200, 'Ulasan saya', { testimonial, canWrite });
};

export const saveMyTestimonial = async (req, res) => {
  if (!await testimonialRepository.hasCompletedOrder(req.user.id)) {
    throw new AuthorizationError('Ulasan bisa ditulis setelah ada pesanan yang selesai');
  }
  const testimonial = await testimonialRepository.save(req.user.id, req.validated);

  return response(res, 200, 'Ulasan terkirim', { testimonial });
};

export const getAllTestimonials = async (req, res) => {
  const testimonials = await testimonialRepository.getAll();

  return response(res, 200, 'Semua testimoni', { testimonials });
};

export const publishTestimonial = async (req, res) => {
  const testimonial = z.uuid().safeParse(req.params.id).success
    && await testimonialRepository.setPublished(req.params.id, req.validated.isPublished);
  if (!testimonial) {
    throw new NotFoundError('Testimoni tidak ditemukan');
  }

  return response(res, 200, 'Testimoni diperbarui', { testimonial });
};
