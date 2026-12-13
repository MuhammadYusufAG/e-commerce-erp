import { randomUUID } from 'node:crypto';
import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const BUCKET = 'payment-proofs';

const checkError = (error) => {
  if (!error) return;
  if (error.code === '22P02') throw new InvariantError('Format id tidak valid');
  throw error;
};

const setOrderStatus = async (orderId, status) => {
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
  checkError(error);
};

class PaymentRepository {
  async uploadProof(userId, orderId, file) {
    const { data: order, error } = await supabase
      .from('orders').select('id, status, payment:payments(id, method)')
      .eq('id', orderId).eq('user_id', userId)
      .maybeSingle();
    checkError(error);
    if (!order) return false;
    if (order.payment.method !== 'qris') throw new InvariantError('Pesanan ini tidak memakai QRIS');
    if (order.status !== 'menunggu_pembayaran') {
      throw new InvariantError('Pesanan ini tidak sedang menunggu pembayaran');
    }

    const path = `${order.id}/${randomUUID()}.${file.mimetype.split('/')[1]}`;
    const bucket = supabase.storage.from(BUCKET);
    const upload = await bucket.upload(path, file.buffer, { contentType: file.mimetype });
    if (upload.error) throw upload.error;

    const update = await supabase
      .from('payments').update({ proof_path: path, status: 'diperiksa' })
      .eq('id', order.payment.id);
    if (update.error) {
      await bucket.remove([path]);
      checkError(update.error);
    }

    await setOrderStatus(order.id, 'menunggu_verifikasi');
    return { status: 'diperiksa' };
  }

  async getPendingPayments() {
    const { data, error } = await supabase
      .from('payments')
      .select('id, amount, proof_path, order:orders(id, order_number, user:users(name, email))')
      .eq('status', 'diperiksa');
    checkError(error);

    // bucket privat: admin diberi tautan sementara (5 menit)
    return Promise.all(data.map(async ({ proof_path: path, ...payment }) => {
      const signed = await supabase.storage.from(BUCKET).createSignedUrl(path, 300);
      return { ...payment, proofUrl: signed.data?.signedUrl ?? null };
    }));
  }

  async verifyPayment(id, adminId, status) {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status,
        verified_by: adminId,
        paid_at: status === 'lunas' ? new Date().toISOString() : null,
      })
      .eq('id', id).eq('status', 'diperiksa')
      .select('id, order_id, status')
      .maybeSingle();
    checkError(error);
    if (!data) return false;

    // ditolak: pelanggan boleh mengunggah bukti lagi
    await setOrderStatus(data.order_id, status === 'lunas' ? 'diproses' : 'menunggu_pembayaran');
    return data;
  }
}

export default PaymentRepository;
