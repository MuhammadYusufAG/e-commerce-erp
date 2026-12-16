import { randomUUID } from 'node:crypto';
import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const BUCKET = 'return-photos';
const RETURN_DAYS = 7; // sama dengan fungsi create_return
const COLUMNS = `id, type, qty, reason, status, admin_note, refund_amount, created_at,
  exchange:product_variants!exchange_variant_id(size, color, stock)`;

const checkError = (error) => {
  if (!error) return;
  if (error.code === 'P0001') throw new InvariantError(error.message);
  if (error.code === '22P02') throw new InvariantError('Format id tidak valid');
  if (error.code === 'PGRST205' || error.code === 'PGRST200') {
    throw new InvariantError('Tabel returns belum dibuat. Jalankan database/012-returns.sql');
  }
  throw error;
};

class ReturnRepository {
  // semua yang dibutuhkan bagian retur di halaman pesanan pelanggan
  async getOrderReturns(userId, orderId) {
    const { data: order, error } = await supabase
      .from('orders')
      .select(`id, status, shipment:shipments(delivered_at),
        items:order_items(id, product_name, qty, variant_id,
          variant:product_variants(
            product:products(variants:product_variants(id, size, color, stock))),
          returns(${COLUMNS}))`)
      .eq('id', orderId).eq('user_id', userId)
      .maybeSingle();
    checkError(error);
    if (!order) return false;

    const deliveredAt = order.shipment?.delivered_at;
    const deadline = deliveredAt
      ? new Date(new Date(deliveredAt).getTime() + RETURN_DAYS * 24 * 60 * 60 * 1000)
      : null;

    return {
      deadline,
      isOpen: order.status === 'selesai' && deadline !== null && deadline > new Date(),
      items: order.items.map(({ returns, variant, ...item }) => ({
        id: item.id,
        productName: item.product_name,
        remaining: item.qty - returns
          .filter((entry) => entry.status !== 'ditolak')
          .reduce((total, entry) => total + entry.qty, 0),
        options: variant.product.variants
          .filter((option) => option.id !== item.variant_id && option.stock > 0),
      })),
      returns: order.items
        .flatMap((item) => item.returns.map((entry) => ({
          ...entry, productName: item.product_name,
        })))
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    };
  }

  async createReturn(userId, orderId, data, file) {
    // barang harus benar-benar milik pesanan di alamat URL
    const { data: item, error } = await supabase
      .from('order_items').select('id')
      .eq('id', data.orderItemId).eq('order_id', orderId)
      .maybeSingle();
    checkError(error);
    if (!item) return false;

    const bucket = supabase.storage.from(BUCKET);
    let path = null;
    if (file) {
      path = `${orderId}/${randomUUID()}.${file.mimetype.split('/')[1]}`;
      const upload = await bucket.upload(path, file.buffer, { contentType: file.mimetype });
      if (upload.error) throw upload.error;
    }

    const result = await supabase.rpc('create_return', {
      p_user_id: userId,
      p_order_item_id: data.orderItemId,
      p_type: data.type,
      p_exchange_variant_id: data.exchangeVariantId ?? null,
      p_qty: data.qty,
      p_reason: data.reason,
      p_photo_path: path,
    });
    if (result.error) {
      if (path) await bucket.remove([path]);
      checkError(result.error);
    }
    return { id: result.data };
  }

  async getAllReturns() {
    const { data, error } = await supabase
      .from('returns')
      .select(`${COLUMNS}, photo_path,
        item:order_items(product_name, price,
          order:orders(order_number, customer:users(name, email), shipment:shipments(phone)))`)
      .order('created_at', { ascending: false });
    checkError(error);

    return Promise.all(data.map(async ({ photo_path: path, ...entry }) => {
      if (!path) return { ...entry, photoUrl: null };
      const signed = await supabase.storage.from(BUCKET).createSignedUrl(path, 300);
      return { ...entry, photoUrl: signed.data?.signedUrl ?? null };
    }));
  }

  async getType(id) {
    const { data, error } = await supabase
      .from('returns').select('type').eq('id', id).maybeSingle();
    checkError(error);
    return data?.type ?? false;
  }

  async updateStatus(id, adminId, { status, restock, note }) {
    const { error } = await supabase.rpc('update_return_status', {
      p_return_id: id,
      p_status: status,
      p_restock: restock,
      p_note: note ?? null,
      p_user_id: adminId,
    });
    checkError(error);
    return { id, status };
  }
}

export default ReturnRepository;
