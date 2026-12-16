import UserRepository from '../services/users/repositories/user-repositories.js';
import AuthorizationError from '../exceptions/authorization-error.js';

const userRepository = new UserRepository();

const authorize = (...roles) => async (req, res, next) => {
  const role = await userRepository.getUserRole(req.user.id);
  if (!roles.includes(role)) {
    throw new AuthorizationError('Anda tidak punya akses');
  }
  req.user.role = role; // dipakai controller untuk aturan yang lebih rinci
  next();
};

export default authorize;
