import ReturnRepository from '../repositories/return-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';
import AuthorizationError from '../../../exceptions/authorization-error.js';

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
  const type = await returnRepository.getType(req.params.id);
  if (!type) {
    throw new NotFoundError('Pengajuan tidak ditemukan');
  }

  // pemisahan tugas: barang diurus gudang, uang keluar diurus keuangan
  const isRefund = req.validated.status === 'selesai' && type === 'retur';
  const allowed = ['super_admin', isRefund ? 'admin_keuangan' : 'admin_gudang'];
  if (!allowed.includes(req.user.role)) {
    throw new AuthorizationError(isRefund
      ? 'Pengembalian dana diselesaikan oleh admin keuangan'
      : 'Keputusan ini diambil oleh admin gudang');
  }

  const updated = await returnRepository.updateStatus(req.params.id, req.user.id, req.validated);

  return response(res, 200, 'Status pengajuan diubah', { return: updated });
};
