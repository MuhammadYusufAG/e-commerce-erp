import multer from 'multer';
import InvariantError from '../exceptions/invariant-error.js';

const TYPES = ['image/png', 'image/jpeg', 'image/webp'];

// Label jenis file dikirim oleh pengirim dan bisa dipalsukan, jadi isi filenya yang diperiksa
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff]);

const detectType = (buffer) => {
  if (buffer.subarray(0, 8).equals(PNG)) return 'image/png';
  if (buffer.subarray(0, 3).equals(JPEG)) return 'image/jpeg';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
};

const upload = multer({
  // file ditampung di memori
  storage: multer.memoryStorage(),
  // maksimal 2 MB
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!TYPES.includes(file.mimetype)) {
      return cb(new InvariantError('Foto harus PNG, JPG, atau WebP'));
    }
    return cb(null, true);
  },
// nama field: image
}).single('image');

const uploadImage = (req, res, next) => {
  upload(req, res, (error) => {
    if (error?.code === 'LIMIT_FILE_SIZE') return next(new InvariantError('Ukuran foto maksimal 2 MB'));
    if (error instanceof multer.MulterError) return next(new InvariantError('Kirim satu file dengan nama field "image"'));
    if (error || !req.file) return next(error);

    const type = detectType(req.file.buffer);
    if (!type) return next(new InvariantError('Isi file bukan gambar PNG, JPG, atau WebP'));
    req.file.mimetype = type;
    return next();
  });
};

export default uploadImage;
