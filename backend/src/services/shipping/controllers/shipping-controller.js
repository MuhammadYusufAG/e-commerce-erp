import ShippingRepository from '../repositories/shipping-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const shippingRepository = new ShippingRepository();

export const getMethods = async (req, res) => {
  const shippingMethods = await shippingRepository.getMethods();

  return response(res, 200, 'Daftar tarif pengiriman', { shippingMethods });
};

export const createMethod = async (req, res) => {
  const shippingMethod = await shippingRepository.addMethod(req.validated);

  return response(res, 201, 'Tarif berhasil ditambahkan', { shippingMethod });
};

export const updateMethod = async (req, res) => {
  const shippingMethod = await shippingRepository.updateMethod(req.params.id, req.validated);
  if (!shippingMethod) {
    throw new NotFoundError('Tarif tidak ditemukan');
  }

  return response(res, 200, 'Tarif berhasil diubah', { shippingMethod });
};

export const deleteMethod = async (req, res) => {
  const deleted = await shippingRepository.deleteMethod(req.params.id);
  if (!deleted) {
    throw new NotFoundError('Tarif tidak ditemukan');
  }

  return response(res, 200, 'Tarif berhasil dihapus', null);
};
