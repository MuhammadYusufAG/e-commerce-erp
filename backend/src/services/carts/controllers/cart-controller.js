import CartRepository from '../repositories/cart-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const cartRepository = new CartRepository();

export const getCart = async (req, res) => {
  const items = await cartRepository.getItems(req.user.id);

  // subtotal dihitung server dari harga terbaru setelah diskon
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.variant.product.final_price, 0);

  return response(res, 200, 'Isi keranjang', { items, subtotal });
};

export const addCartItem = async (req, res) => {
  const item = await cartRepository.addItem(req.user.id, req.validated);

  return response(res, 201, 'Barang ditambahkan ke keranjang', { item });
};

export const updateCartItem = async (req, res) => {
  const item = await cartRepository.updateItem(req.user.id, req.params.id, req.validated.qty);
  if (!item) {
    throw new NotFoundError('Barang tidak ada di keranjang');
  }

  return response(res, 200, 'Jumlah berhasil diubah', { item });
};

export const deleteCartItem = async (req, res) => {
  const item = await cartRepository.deleteItem(req.user.id, req.params.id);
  if (!item) {
    throw new NotFoundError('Barang tidak ada di keranjang');
  }

  return response(res, 200, 'Barang dihapus dari keranjang');
};
