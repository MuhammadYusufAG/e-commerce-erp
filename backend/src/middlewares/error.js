import ClientError from '../exceptions/client-error.js';
import response from '../utils/response.js';

const ErrorHandler = (err, req, res, next) => {
  if (err instanceof ClientError) {
    return response(res, err.statusCode, err.message, null);
  }
  if (err.type === 'entity.parse.failed') {
    return response(res, 400, 'Format JSON tidak valid', null);
  }
  console.error(err);
  return response(res, 500, 'Terjadi kesalahan pada server', null);
};

export default ErrorHandler;
