import PaymentRepository from '../repositories/payment-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';
import InvariantError from '../../../exceptions/invariant-error.js';
import { getMerchant } from '../../../utils/qris.js';

const paymentRepository = new PaymentRepository();

export const uploadProof = async (req, res) => {
  if (!req.file) {
    throw new InvariantError('Bukti bayar wajib diunggah');
  }
  const payment = await paymentRepository.uploadProof(req.user.id, req.params.id, req.file);
  if (!payment) {
    throw new NotFoundError('Pesanan tidak ditemukan');
  }

  return response(res, 201, 'Bukti bayar terkirim, menunggu pemeriksaan', { payment });
};

export const getPendingPayments = async (req, res) => {
  const [payments, usedRefs] = await Promise.all([
    paymentRepository.getPendingPayments(),
    paymentRepository.getUsedRefs(),
  ]);
  const merchant = getMerchant(process.env.QRIS_STATIC);

  return response(res, 200, 'Pembayaran yang perlu diperiksa', { payments, usedRefs, merchant });
};

export const verifyPayment = async (req, res) => {
  const payment = await paymentRepository.verifyPayment(req.params.id, req.user.id, req.validated);
  if (!payment) {
    throw new NotFoundError('Pembayaran tidak ditemukan atau sudah diperiksa');
  }

  return response(res, 200, 'Status pembayaran diubah', { payment });
};
