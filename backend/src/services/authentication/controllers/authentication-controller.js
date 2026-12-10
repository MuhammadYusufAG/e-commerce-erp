import UserRepository from '../../users/repositories/user-repositories.js';
import AuthenticationRepository from '../repositories/authentication-repositories.js';
import TokenManager from '../../../security/token-manager.js';
import response from '../../../utils/response.js';
import AuthenticationError from '../../../exceptions/authentication-error.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const userRepository = new UserRepository();
const authenticationRepository = new AuthenticationRepository();

// pastikan refresh token asli DAN masih tercatat di database
const checkRefreshToken = async (token) => {
  const payload = TokenManager.verifyRefreshToken(token);
  const registered = await authenticationRepository.verifyRefreshToken(token);
  if (!registered) {
    throw new InvariantError('Refresh token tidak ditemukan di database');
  }
  return payload;
};

export const login = async (req, res) => {
  const { email, password } = req.validated;

  const id = await userRepository.verifyUserCredential(email, password);
  if (!id) {
    throw new AuthenticationError('Email atau password salah');
  }

  const accessToken = TokenManager.generateAccessToken({ id });
  const refreshToken = TokenManager.generateRefreshToken({ id });
  await authenticationRepository.addRefreshToken(refreshToken, id);

  return response(res, 200, 'Login berhasil', { accessToken, refreshToken });
};

export const refreshToken = async (req, res) => {
  const { id } = await checkRefreshToken(req.validated.refreshToken);
  const accessToken = TokenManager.generateAccessToken({ id });

  return response(res, 200, 'Refresh token berhasil', { accessToken });
};

export const logout = async (req, res) => {
  const { id } = await checkRefreshToken(req.validated.refreshToken);
  if (id !== req.user.id) {
    throw new AuthenticationError('Refresh token bukan milik Anda');
  }
  await authenticationRepository.deleteRefreshToken(req.validated.refreshToken);

  return response(res, 200, 'Logout berhasil', null);
};
