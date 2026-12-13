import OrderRepository from '../repositories/order-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';
import InvariantError from '../../../exceptions/invariant-error.js';
import { makeDynamicQris } from '../../../utils/qris.js';

const orderRepository = new OrderRepository();

export const getShippingMethods = async (req, res) => {
  const shippingMethods = await orderRepository.getShippingMethods();

  return response(res, 200, 'Daftar metode pengiriman', { shippingMethods });
};

export const createOrder = async (req, res) => {
  const order = await orderRepository.createOrder(req.user.id, req.validated);

  return response(res, 201, 'Pesanan berhasil dibuat', { order });
};

export const getOrders = async (req, res) => {
  const orders = await orderRepository.getOrders(req.user.id);

  return response(res, 200, 'Riwayat pesanan', { orders });
};

export const getOrder = async (req, res) => {
  const order = await orderRepository.getOrderById(req.user.id, req.params.id);
  if (!order) {
    throw new NotFoundError('Pesanan tidak ditemukan');
  }

  return response(res, 200, 'Detail pesanan', { order });
};

export const getOrderQris = async (req, res) => {
  const order = await orderRepository.getOrderById(req.user.id, req.params.id);
  if (!order) {
    throw new NotFoundError('Pesanan tidak ditemukan');
  }
  if (order.payment?.method !== 'qris') {
    throw new InvariantError('Pesanan ini tidak memakai QRIS');
  }
  if (order.status !== 'menunggu_pembayaran') {
    throw new InvariantError('Pesanan ini tidak sedang menunggu pembayaran');
  }

  // nominal diambil dari database, bukan dari pengguna
  const qris = makeDynamicQris(process.env.QRIS_STATIC, order.total);

  return response(res, 200, 'QRIS pembayaran', { qris, amount: order.total });
};

export const getAllOrders = async (req, res) => {
  const orders = await orderRepository.getAllOrders();

  return response(res, 200, 'Semua pesanan', { orders });
};

export const updateOrderStatus = async (req, res) => {
  const order = await orderRepository.updateStatus(req.params.id, req.validated);

  return response(res, 200, 'Status pesanan diubah', { order });
};
