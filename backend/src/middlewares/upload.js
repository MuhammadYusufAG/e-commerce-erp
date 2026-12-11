import multer from 'multer';
import InvariantError from '../exceptions/invariant-error.js';

const TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),            // file ditampung di memori
  limits: { fileSize: 2 * 1024 * 1024 },      // maksimal 2 MB
  fileFilter: (req, file, cb) => {
    if (!TYPES.includes(file.mimetype)) {
      return cb(new InvariantError('Foto harus PNG, JPG, atau WebP'));
    }
    return cb(null, true);
  },
}).single('image');                           // nama field: image

const uploadImage = (req, res, next) => {
  upload(req, res, (error) => {
    if (error?.code === 'LIMIT_FILE_SIZE') return next(new InvariantError('Ukuran foto maksimal 2 MB'));
    if (error instanceof multer.MulterError) return next(new InvariantError('Kirim satu file dengan nama field "image"'));
    return next(error);
  });
};

export default uploadImage;
