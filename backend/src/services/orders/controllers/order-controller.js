import OrderRepository from '../repositories/order-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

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
