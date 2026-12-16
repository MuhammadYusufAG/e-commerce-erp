import CategoryRepository from '../repositories/category-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const categoryRepository = new CategoryRepository();

export const getCategories = async (req, res) => {
  const categories = await categoryRepository.getCategories();

  return response(res, 200, 'Daftar kategori', { categories });
};

export const getAllCategories = async (req, res) => {
  const categories = await categoryRepository.getAllCategories();

  return response(res, 200, 'Semua kategori', { categories });
};

export const createCategory = async (req, res) => {
  const category = await categoryRepository.addCategory(req.validated);

  return response(res, 201, 'Kategori berhasil ditambahkan', { category });
};

export const updateCategory = async (req, res) => {
  const category = await categoryRepository.updateCategory(req.params.id, req.validated);
  if (!category) {
    throw new NotFoundError('Kategori tidak ditemukan');
  }

  return response(res, 200, 'Kategori berhasil diubah', { category });
};
