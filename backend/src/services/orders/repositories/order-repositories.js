import { customAlphabet } from 'nanoid';
import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

// tanpa 0, O, 1, I supaya tidak tertukar saat dibaca
const generateCode = customAlphabet('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', 8);

const COLUMNS = `id, order_number, status, subtotal, shipping_cost, total, created_at,
  items:order_items(id, variant_id, product_name, price, qty),
  payment:payments(method, amount, status, paid_at, reject_reason),
  shipment:shipments(recipient, phone, address, tracking_number, status,
    method:shipping_methods(name, area))`;

const checkError = (error) => {
  if (!error) return;
  // P0001 = pesan dari raise exception di fungsi create_order
  if (error.code === 'P0001') throw new InvariantError(error.message);
  if (error.code === '22P02') throw new InvariantError('Format id tidak valid');
  throw error;
};

class OrderRepository {
  async getShippingMethods() {
    const { data, error } = await supabase
      .from('shipping_methods').select('id, name, area, cost')
      .eq('is_active', true)
      .order('cost');
    checkError(error);
    return data;
  }

  async createOrder(userId, { addressId, shippingMethodId, paymentMethod }) {
    const { data: orderId, error } = await supabase.rpc('create_order', {
      p_user_id: userId,
      p_order_number: `ORD-${generateCode()}`,
      p_address_id: addressId,
      p_shipping_method_id: shippingMethodId,
      p_payment_method: paymentMethod,
    });
    checkError(error);
    return this.getOrderById(userId, orderId);
  }

  async getOrders(userId) {
    const { data, error } = await supabase
      .from('orders').select(COLUMNS)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    checkError(error);
    return data;
  }

  async getOrderById(userId, id) {
    const { data, error } = await supabase
      .from('orders').select(COLUMNS)
      .eq('id', id).eq('user_id', userId)
      .maybeSingle();
    checkError(error);
    return data ?? false;
  }

  async getAllOrders() {
    const { data, error } = await supabase
      .from('orders').select(`${COLUMNS}, customer:users(name, email)`)
      .order('created_at', { ascending: false });
    checkError(error);
    return data;
  }

  async updateStatus(id, { status, trackingNumber }) {
    const { error } = await supabase.rpc('update_order_status', {
      p_order_id: id,
      p_status: status,
      p_tracking_number: trackingNumber ?? null,
    });
    checkError(error);

    const { data, error: readError } = await supabase
      .from('orders').select(COLUMNS).eq('id', id).single();
    checkError(readError);
    return data;
  }
}

export default OrderRepository;
