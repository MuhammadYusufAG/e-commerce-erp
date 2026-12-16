import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const COLUMNS = 'id, name, area, cost, is_active';

const checkError = (error) => {
  if (!error) return;
  if (error.code === '22P02') throw new InvariantError('Format id tidak valid');
  if (error.code === '23503') {
    throw new InvariantError('Tarif ini sudah dipakai pesanan, jadi tidak bisa dihapus. Nonaktifkan saja.');
  }
  throw error;
};

class ShippingRepository {
  async getMethods() {
    const { data, error } = await supabase
      .from('shipping_methods').select(COLUMNS)
      .order('name')
      .order('cost');
    checkError(error);
    return data;
  }

  async addMethod({ name, area, cost }) {
    const { data, error } = await supabase
      .from('shipping_methods').insert({ name, area, cost }).select(COLUMNS).single();
    checkError(error);
    return data;
  }

  async updateMethod(id, { name, area, cost, isActive }) {
    const { data, error } = await supabase
      .from('shipping_methods')
      .update({ name, area, cost, is_active: isActive })
      .eq('id', id)
      .select(COLUMNS)
      .maybeSingle();
    checkError(error);
    return data ?? false;
  }

  async deleteMethod(id) {
    const { data, error } = await supabase
      .from('shipping_methods').delete().eq('id', id).select('id').maybeSingle();
    checkError(error);
    return Boolean(data);
  }
}

export default ShippingRepository;
