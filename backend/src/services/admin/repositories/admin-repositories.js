import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

// password_hash sengaja tidak ikut diambil
const COLUMNS = 'id, name, email, phone, role, is_active, created_at';

const checkError = (error) => {
  if (!error) return;
  if (error.code === '22P02') throw new InvariantError('Format id tidak valid');
  throw error;
};

class AdminRepository {
  async getUsers() {
    const { data, error } = await supabase
      .from('users').select(COLUMNS)
      .neq('role', 'pelanggan')
      .order('created_at', { ascending: false });
    checkError(error);
    return data;
  }

  async getCustomers() {
    const { data, error } = await supabase
      .from('users').select(`${COLUMNS}, orders(count)`)
      .eq('role', 'pelanggan')
      .order('name');
    checkError(error);
    return data.map(({ orders, ...customer }) => ({ ...customer, orderCount: orders[0]?.count ?? 0 }));
  }

  async getCustomerOrders(userId) {
    const { data, error } = await supabase
      .from('orders')
      .select(`id, order_number, status, total, created_at,
        items:order_items(product_name, qty),
        payment:payments(method),
        shipment:shipments(tracking_number)`)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    checkError(error);
    return data;
  }

  async updateUser(id, { role, isActive }) {
    const { data, error } = await supabase
      .from('users').update({ role, is_active: isActive })
      .eq('id', id)
      .neq('role', 'pelanggan')
      .select(COLUMNS)
      .maybeSingle();
    checkError(error);
    if (!data) return false;

    // akun yang dinonaktifkan tidak bisa memperbarui tokennya lagi
    if (isActive === false) {
      const result = await supabase.from('authentications').delete().eq('user_id', id);
      checkError(result.error);
    }
    return data;
  }
}

export default AdminRepository;
