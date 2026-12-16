import ProductRepository from '../repositories/product-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const productRepository = new ProductRepository();

export const getProducts = async (req, res) => {
  const products = await productRepository.getProducts();

  return response(res, 200, 'Daftar produk', { products });
};

export const getAllProducts = async (req, res) => {
  const products = await productRepository.getAllProducts();

  return response(res, 200, 'Semua produk', { products });
};

export const deleteProduct = async (req, res) => {
  const deleted = await productRepository.deleteProduct(req.params.id);
  if (!deleted) {
    throw new NotFoundError('Produk tidak ditemukan');
  }

  return response(res, 200, 'Produk berhasil dihapus', null);
};

export const deleteImage = async (req, res) => {
  const deleted = await productRepository.deleteImage(req.params.id, req.params.imageId);
  if (!deleted) {
    throw new NotFoundError('Foto tidak ditemukan');
  }

  return response(res, 200, 'Foto berhasil dihapus', null);
};

export const getProduct = async (req, res) => {
  const product = await productRepository.getProductBySlug(req.params.slug);
  if (!product) {
    throw new NotFoundError('Produk tidak ditemukan');
  }

  return response(res, 200, 'Detail produk', { product });
};

export const createProduct = async (req, res) => {
  const product = await productRepository.addProduct(req.validated);

  return response(res, 201, 'Produk berhasil ditambahkan', { product });
};

export const updateProduct = async (req, res) => {
  const product = await productRepository.updateProduct(req.params.id, req.validated);
  if (!product) {
    throw new NotFoundError('Produk tidak ditemukan');
  }

  return response(res, 200, 'Produk berhasil diubah', { product });
};

export const createVariant = async (req, res) => {
  const variant = await productRepository.addVariant(req.params.id, req.validated);

  return response(res, 201, 'Varian berhasil ditambahkan', { variant });
};

export const createImage = async (req, res) => {
  if (!req.file) {
    throw new InvariantError('Foto wajib diunggah');
  }
  const image = await productRepository.addImage(req.params.id, req.file, req.validated);

  return response(res, 201, 'Foto berhasil diunggah', { image });
};
