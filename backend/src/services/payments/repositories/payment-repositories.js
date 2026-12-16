import { createHash, randomUUID } from 'node:crypto';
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
      .from('payments').update({
        proof_path: path,
        proof_hash: createHash('sha256').update(file.buffer).digest('hex'),
        status: 'diperiksa',
        reject_reason: null,
        transaction_ref: null,
      })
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
      .select('id, amount, proof_path, proof_hash, order:orders(id, order_number, created_at, user:users(name, email))')
      .eq('status', 'diperiksa');
    checkError(error);

    // pesanan lain yang memakai file bukti yang sama persis
    const hashes = data.map((payment) => payment.proof_hash).filter(Boolean);
    const same = hashes.length > 0
      ? await supabase.from('payments').select('id, proof_hash, order:orders(order_number)').in('proof_hash', hashes)
      : { data: [] };
    checkError(same.error);

    // yang paling lama menunggu di atas
    data.sort((a, b) => a.order.created_at.localeCompare(b.order.created_at));

    // bucket privat: admin diberi tautan sementara (5 menit)
    return Promise.all(data.map(async ({ proof_path: path, proof_hash: hash, ...payment }) => {
      const signed = await supabase.storage.from(BUCKET).createSignedUrl(path, 300);
      const sameProof = same.data
        .filter((other) => other.proof_hash === hash && other.id !== payment.id)
        .map((other) => other.order.order_number);
      return { ...payment, sameProof, proofUrl: signed.data?.signedUrl ?? null };
    }));
  }

  // No. Transaksi pembayaran yang sudah lunas, untuk mengenali bukti yang dipakai ulang
  async getUsedRefs() {
    const { data, error } = await supabase
      .from('payments')
      .select('transaction_ref, order:orders(order_number)')
      .eq('status', 'lunas')
      .not('transaction_ref', 'is', null);
    checkError(error);
    return data.map((payment) => ({ ref: payment.transaction_ref, orderNumber: payment.order.order_number }));
  }

  async verifyPayment(id, adminId, { status, reason, transactionRef }) {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status,
        reject_reason: reason ?? null,
        transaction_ref: transactionRef ?? null,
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
