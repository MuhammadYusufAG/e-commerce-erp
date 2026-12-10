import AuthenticationError from '../exceptions/authentication-error.js';
import TokenManager from '../security/token-manager.js';

const authenticateToken = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AuthenticationError('Anda belum login');
  }
  const { id } = TokenManager.verifyAccessToken(token);
  req.user = { id };
  next();
};

export default authenticateToken;
