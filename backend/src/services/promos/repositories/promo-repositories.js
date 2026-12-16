import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const COLUMNS = `id, title, discount_percent, starts_at, ends_at, is_active, product_id, category_id,
  product:products(name, slug, is_active), category:categories(name)`;

const checkError = (error) => {
  if (!error) return;
  if (error.code === '23503') throw new InvariantError('Produk atau kategori tidak ditemukan');
  if (error.code === '23514') throw new InvariantError('Periksa lagi tanggal dan sasaran promo');
  throw error;
};

const toRow = ({ title, discountPercent, productId, categoryId, startsAt, endsAt, isActive }) => ({
  title,
  discount_percent: discountPercent,
  product_id: productId,
  category_id: categoryId,
  starts_at: startsAt,
  ends_at: endsAt,
  is_active: isActive,
});

class PromoRepository {
  // promo yang sedang berjalan saat ini
  async getRunning() {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('promos').select(COLUMNS)
      .eq('is_active', true).lte('starts_at', now).gt('ends_at', now)
      .order('discount_percent', { ascending: false });
    checkError(error);
    return data.filter((promo) => promo.product?.is_active !== false);
  }

  async getAll() {
    const { data, error } = await supabase
      .from('promos').select(COLUMNS)
      .order('created_at', { ascending: false });
    checkError(error);
    return data;
  }

  async add(promo) {
    const { data, error } = await supabase
      .from('promos').insert(toRow(promo)).select(COLUMNS).single();
    checkError(error);
    return data;
  }

  async update(id, changes) {
    const { data, error } = await supabase
      .from('promos').update(toRow(changes)).eq('id', id).select(COLUMNS).maybeSingle();
    checkError(error);
    return data ?? false;
  }

  async delete(id) {
    const { data, error } = await supabase
      .from('promos').delete().eq('id', id).select('id').maybeSingle();
    checkError(error);
    return data ?? false;
  }
}

export default PromoRepository;
