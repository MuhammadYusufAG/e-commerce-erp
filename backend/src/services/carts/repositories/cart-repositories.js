import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const COLUMNS = `id, qty,
  variant:product_variants(id, sku, size, color, stock,
    product:products(id, name, slug, price, discount_percent, final_price, is_active,
      images:product_images(color, view, url)))`;

const checkError = (error) => {
  if (!error) return;
  if (error.code === '23514') throw new InvariantError('Jumlah maksimal 100');
  if (error.code === '22P02') throw new InvariantError('Format id tidak valid');
  throw error;
};

// inCart = jumlah yang sudah ada di keranjang, supaya pesannya jelas masih bisa tambah berapa
const checkStock = async (variantId, qty, inCart = 0) => {
  const { data, error } = await supabase
    .from('product_variants')
    .select('stock, product:products(is_active)')
    .eq('id', variantId)
    .maybeSingle();
  checkError(error);
  if (!data || !data.product.is_active) throw new NotFoundError('Produk tidak ditemukan');
  if (qty <= data.stock) return;

  const canAdd = Math.max(0, data.stock - inCart);
  if (inCart > 0 && canAdd === 0) {
    throw new InvariantError(`Semua stok (${data.stock}) sudah ada di keranjangmu`);
  }
  if (inCart > 0) {
    throw new InvariantError(`Di keranjang sudah ada ${inCart}, hanya bisa tambah ${canAdd} lagi`);
  }
  throw new InvariantError(`Stok tidak cukup, tersisa ${data.stock}`);
};

class CartRepository {
  async getItems(userId) {
    const { data, error } = await supabase
      .from('cart_items').select(COLUMNS)
      .eq('user_id', userId)
      .order('created_at');
    checkError(error);
    return data;
  }

  async addItem(userId, { variantId, qty }) {
    const current = await supabase
      .from('cart_items').select('qty')
      .eq('user_id', userId).eq('variant_id', variantId)
      .maybeSingle();
    checkError(current.error);

    const inCart = current.data?.qty ?? 0;
    const total = inCart + qty;
    await checkStock(variantId, total, inCart);

    const { data, error } = await supabase
      .from('cart_items')
      .upsert({ user_id: userId, variant_id: variantId, qty: total }, { onConflict: 'user_id,variant_id' })
      .select(COLUMNS)
      .single();
    checkError(error);
    return data;
  }

  async updateItem(userId, id, qty) {
    const item = await supabase
      .from('cart_items').select('variant_id')
      .eq('id', id).eq('user_id', userId)
      .maybeSingle();
    checkError(item.error);
    if (!item.data) return false;

    await checkStock(item.data.variant_id, qty);

    const { data, error } = await supabase
      .from('cart_items').update({ qty })
      .eq('id', id).eq('user_id', userId)
      .select(COLUMNS)
      .single();
    checkError(error);
    return data;
  }

  async deleteItem(userId, id) {
    const { data, error } = await supabase
      .from('cart_items').delete()
      .eq('id', id).eq('user_id', userId)
      .select('id')
      .maybeSingle();
    checkError(error);
    return data ?? false;
  }
}

export default CartRepository;
