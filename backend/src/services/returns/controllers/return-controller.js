import ReturnRepository from '../repositories/return-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const returnRepository = new ReturnRepository();

export const getOrderReturns = async (req, res) => {
  const data = await returnRepository.getOrderReturns(req.user.id, req.params.id);
  if (!data) {
    throw new NotFoundError('Pesanan tidak ditemukan');
  }

  return response(res, 200, 'Retur pesanan', data);
};

export const createReturn = async (req, res) => {
  const created = await returnRepository.createReturn(
    req.user.id,
    req.params.id,
    req.validated,
    req.file,
  );
  if (!created) {
    throw new NotFoundError('Barang tidak ditemukan di pesanan ini');
  }

  return response(res, 201, 'Pengajuan terkirim, menunggu pemeriksaan', { return: created });
};

export const getAllReturns = async (req, res) => {
  const returns = await returnRepository.getAllReturns();

  return response(res, 200, 'Semua pengajuan retur', { returns });
};

export const updateReturnStatus = async (req, res) => {
  const updated = await returnRepository.updateStatus(req.params.id, req.user.id, req.validated);

  return response(res, 200, 'Status pengajuan diubah', { return: updated });
};
