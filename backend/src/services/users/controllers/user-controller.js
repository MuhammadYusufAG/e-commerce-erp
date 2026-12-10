import UserRepository from '../repositories/user-repositories.js';
import AuthenticationRepository from '../../authentication/repositories/authentication-repositories.js';
import response from '../../../utils/response.js';
import InvariantError from '../../../exceptions/invariant-error.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const userRepository = new UserRepository();
const authenticationRepository = new AuthenticationRepository();

export const register = async (req, res) => {
  const user = await userRepository.addUser(req.validated);

  return response(res, 201, 'Pendaftaran berhasil', { user });
};

export const getProfile = async (req, res) => {
  const user = await userRepository.getUserById(req.user.id);
  if (!user) {
    throw new NotFoundError('User tidak ditemukan');
  }

  return response(res, 200, 'Profil ditemukan', { user });
};

export const updateProfile = async (req, res) => {
  const user = await userRepository.updateUser(req.user.id, req.validated);
  if (!user) {
    throw new NotFoundError('User tidak ditemukan');
  }

  return response(res, 200, 'Profil berhasil diubah', { user });
};

export const updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.validated;

  const match = await userRepository.verifyPassword(req.user.id, oldPassword);
  if (!match) {
    throw new InvariantError('Password lama salah');
  }

  await userRepository.updatePassword(req.user.id, newPassword);
  // semua sesi login lama dicabut
  await authenticationRepository.deleteAllByUserId(req.user.id);

  return response(res, 200, 'Password berhasil diubah, silakan login lagi', null);
};
