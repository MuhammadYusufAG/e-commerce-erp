import StockRepository from '../repositories/stock-repositories.js';
import response from '../../../utils/response.js';

const stockRepository = new StockRepository();

export const getStock = async (req, res) => {
  const variants = await stockRepository.getStock();

  return response(res, 200, 'Semua stok', { variants });
};

export const getLowStock = async (req, res) => {
  const variants = await stockRepository.getLowStock();

  return response(res, 200, 'Stok menipis', { variants });
};

export const getMovements = async (req, res) => {
  const movements = await stockRepository.getMovements();

  return response(res, 200, 'Riwayat stok', { movements });
};

export const adjustStock = async (req, res) => {
  const variant = await stockRepository.adjustStock(req.user.id, req.validated);

  return response(res, 201, 'Stok berhasil diubah', { variant });
};
