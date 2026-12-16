import supabase from '../../../utils/supabase.js';

const COLUMNS = 'id, rating, content, is_published, updated_at';

class TestimonialRepository {
  async getPublished(limit) {
    const { data, error } = await supabase
      .from('testimonials')
      .select('id, rating, content, user:users(name)')
      .eq('is_published', true)
      .order('updated_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }

  async getByUserId(userId) {
    const { data, error } = await supabase
      .from('testimonials')
      .select(COLUMNS)
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  // hanya pembeli yang pesanannya sudah selesai yang boleh menulis ulasan
  async hasCompletedOrder(userId) {
    const { data, error } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', userId)
      .eq('status', 'selesai')
      .limit(1);
    if (error) throw error;
    return data.length > 0;
  }

  // ulasan yang diubah harus disetujui lagi sebelum tampil
  async save(userId, { rating, content }) {
    const { data, error } = await supabase
      .from('testimonials')
      .upsert({
        user_id: userId, rating, content, is_published: false, updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' })
      .select(COLUMNS)
      .single();
    if (error) throw error;
    return data;
  }

  async getAll() {
    const { data, error } = await supabase
      .from('testimonials')
      .select(`${COLUMNS}, user:users(name, email)`)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async setPublished(id, isPublished) {
    const { data, error } = await supabase
      .from('testimonials')
      .update({ is_published: isPublished })
      .eq('id', id)
      .select(COLUMNS)
      .maybeSingle();
    if (error) throw error;
    return data ?? false;
  }
}

export default TestimonialRepository;
