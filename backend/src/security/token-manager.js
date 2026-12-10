import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import AuthenticationError from '../exceptions/authentication-error.js';
import InvariantError from '../exceptions/invariant-error.js';

const TokenManager = {
  generateAccessToken({ id }) {
    return jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  },

  generateRefreshToken({ id }) {
    return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
      expiresIn: '7d',
      jwtid: randomUUID(),
    });
  },

  verifyAccessToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
    } catch {
      throw new AuthenticationError('Access token tidak valid atau kedaluwarsa');
    }
  },

  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
    } catch {
      throw new InvariantError('Refresh token tidak valid');
    }
  },
};

export default TokenManager;
