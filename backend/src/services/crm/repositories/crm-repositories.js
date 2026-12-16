import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const LEAD_COLUMNS = 'id, name, email, phone, source, status, created_at';
// interactions punya dua hubungan ke users, jadi yang dipakai harus disebut
const NOTE_COLUMNS = 'id, channel, note, created_at, author:users!interactions_created_by_fkey(name)';

const checkError = (error) => {
  if (!error) return;
  if (error.code === '23514') throw new InvariantError('Isi email atau nomor telepon');
  if (error.code === '23503') throw new InvariantError('Data yang dituju tidak ditemukan');
  throw error;
};

class CrmRepository {
  // hasAccount: emailnya sudah terdaftar sebagai pelanggan di toko
  async getLeads() {
    const { data, error } = await supabase
      .from('leads').select(`${LEAD_COLUMNS}, interactions(count)`)
      .order('created_at', { ascending: false });
    checkError(error);

    const emails = data.map((lead) => lead.email).filter(Boolean);
    const users = emails.length > 0
      ? await supabase.from('users').select('email').eq('role', 'pelanggan').in('email', emails)
      : { data: [] };
    checkError(users.error);
    const registered = new Set(users.data.map((user) => user.email));

    return data.map(({ interactions, ...lead }) => ({
      ...lead,
      noteCount: interactions[0]?.count ?? 0,
      hasAccount: registered.has(lead.email),
    }));
  }

  // Nomor atau email yang sudah dipakai calon lain ditolak
  async verifyNewContact({ phone, email }, excludeId) {
    const contacts = [['phone', phone, 'Nomor telepon'], ['email', email, 'Email']]
      .filter(([, value]) => value);

    await Promise.all(contacts.map(async ([column, value, label]) => {
      let query = supabase.from('leads').select('name').eq(column, value).limit(1);
      if (excludeId) query = query.neq('id', excludeId);
      const { data, error } = await query;
      checkError(error);
      if (data.length > 0) throw new InvariantError(`${label} sudah dipakai ${data[0].name}`);
    }));
  }

  async addLead(lead) {
    const { data, error } = await supabase
      .from('leads').insert(lead).select(LEAD_COLUMNS).single();
    checkError(error);
    return data;
  }

  async updateLead(id, changes) {
    const { data, error } = await supabase
      .from('leads').update(changes).eq('id', id).select(LEAD_COLUMNS).maybeSingle();
    checkError(error);
    return data ?? false;
  }

  async deleteLead(id) {
    const { data, error } = await supabase
      .from('leads').delete().eq('id', id).select('id').maybeSingle();
    checkError(error);
    return data ?? false;
  }

  // column: 'lead_id' atau 'user_id'
  async getInteractions(column, id) {
    const { data, error } = await supabase
      .from('interactions').select(NOTE_COLUMNS)
      .eq(column, id)
      .order('created_at', { ascending: false });
    checkError(error);
    return data;
  }

  async isCustomer(id) {
    const { data, error } = await supabase
      .from('users').select('id').eq('id', id).eq('role', 'pelanggan').maybeSingle();
    checkError(error);
    return Boolean(data);
  }

  async addInteraction({ leadId, userId, channel, note }, createdBy) {
    const { data, error } = await supabase
      .from('interactions')
      .insert({ lead_id: leadId, user_id: userId, channel, note, created_by: createdBy })
      .select(NOTE_COLUMNS)
      .single();
    checkError(error);
    return data;
  }
}

export default CrmRepository;
