import AdminRepository from '../repositories/admin-repositories.js';
import UserRepository from '../../users/repositories/user-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const adminRepository = new AdminRepository();
const userRepository = new UserRepository();

export const createAdmin = async (req, res) => {
  const user = await userRepository.addUser(req.validated);

  return response(res, 201, 'Admin berhasil ditambahkan', { user });
};

export const getUsers = async (req, res) => {
  const users = await adminRepository.getUsers();

  return response(res, 200, 'Daftar pengguna', { users });
};

export const updateUser = async (req, res) => {
  // admin tidak boleh mengunci atau menurunkan dirinya sendiri
  if (req.params.id === req.user.id) {
    throw new InvariantError('Tidak bisa mengubah akun sendiri');
  }
  const user = await adminRepository.updateUser(req.params.id, req.validated);
  if (!user) {
    throw new NotFoundError('Pengguna tidak ditemukan');
  }

  return response(res, 200, 'Pengguna berhasil diubah', { user });
};

export const getCustomers = async (req, res) => {
  const customers = await adminRepository.getCustomers();

  return response(res, 200, 'Daftar pelanggan', { customers });
};

export const getCustomerOrders = async (req, res) => {
  const orders = await adminRepository.getCustomerOrders(req.params.id);

  return response(res, 200, 'Riwayat pesanan pelanggan', { orders });
};
