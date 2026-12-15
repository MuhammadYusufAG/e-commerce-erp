import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const VARIANT = 'id, sku, size, color, stock, min_stock, product:products(id, name)';

const checkError = (error) => {
  if (!error) return;
  if (error.code === 'P0001') throw new InvariantError(error.message);
  throw error;
};

// urutan ukuran yang wajar, bukan urutan abjad
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const sizeRank = (size) => {
  const index = SIZE_ORDER.indexOf(size);
  return index === -1 ? SIZE_ORDER.length : index;
};

class StockRepository {
  async getStock() {
    const { data, error } = await supabase.from('product_variants').select(VARIANT);
    checkError(error);
    return data.sort((a, b) => a.product.name.localeCompare(b.product.name)
      || a.color.localeCompare(b.color)
      || sizeRank(a.size) - sizeRank(b.size));
  }

  async getLowStock() {
    const { data, error } = await supabase
      .from('product_variants').select(VARIANT).order('stock');
    checkError(error);
    // membandingkan dua kolom dilakukan di server
    return data.filter((variant) => variant.stock <= variant.min_stock);
  }

  async getMovements() {
    const { data, error } = await supabase
      .from('stock_movements')
      .select(`id, type, qty, unit_cost, note, created_at,
        variant:product_variants(sku, size, color, product:products(name)),
        order:orders(order_number),
        creator:users(name)`)
      .order('created_at', { ascending: false })
      .limit(100);
    checkError(error);
    return data;
  }

  async adjustStock(userId, { variantId, type, qty, unitCost, note }) {
    const { error } = await supabase.rpc('adjust_stock', {
      p_variant_id: variantId,
      p_type: type,
      p_qty: qty,
      p_unit_cost: unitCost ?? null,
      p_note: note ?? null,
      p_user_id: userId,
    });
    checkError(error);

    const { data, error: readError } = await supabase
      .from('product_variants').select(VARIANT).eq('id', variantId).single();
    checkError(readError);
    return data;
  }
}

export default StockRepository;
