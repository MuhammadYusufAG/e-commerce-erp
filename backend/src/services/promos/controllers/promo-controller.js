import { z } from 'zod';
import PromoRepository from '../repositories/promo-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const promoRepository = new PromoRepository();
const isId = (id) => z.uuid().safeParse(id).success;

export const getPromos = async (req, res) => {
  const promos = await promoRepository.getRunning();

  return response(res, 200, 'Promo yang sedang berjalan', { promos });
};

export const getAllPromos = async (req, res) => {
  const promos = await promoRepository.getAll();

  return response(res, 200, 'Semua promo', { promos });
};

export const createPromo = async (req, res) => {
  const promo = await promoRepository.add(req.validated);

  return response(res, 201, 'Promo ditambahkan', { promo });
};

export const updatePromo = async (req, res) => {
  const promo = isId(req.params.id)
    && await promoRepository.update(req.params.id, req.validated);
  if (!promo) {
    throw new NotFoundError('Promo tidak ditemukan');
  }

  return response(res, 200, 'Promo diubah', { promo });
};

export const deletePromo = async (req, res) => {
  const promo = isId(req.params.id) && await promoRepository.delete(req.params.id);
  if (!promo) {
    throw new NotFoundError('Promo tidak ditemukan');
  }

  return response(res, 200, 'Promo dihapus', null);
};
