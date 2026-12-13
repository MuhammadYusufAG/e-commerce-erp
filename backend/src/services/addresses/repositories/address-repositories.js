import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const COLUMNS = 'id, recipient, phone, street, city, province, postal_code, is_default';

const checkError = (error) => {
  if (!error) return;
  if (error.code === '22P02') throw new InvariantError('Format id tidak valid');
  throw error;
};

const toRow = ({ recipient, phone, street, city, province, postalCode, isDefault }) => ({
  recipient,
  phone,
  street,
  city,
  province,
  postal_code: postalCode,
  is_default: isDefault,
});

// lepas tanda alamat utama yang lama
const clearDefault = async (userId) => {
  const { error } = await supabase
    .from('addresses').update({ is_default: false })
    .eq('user_id', userId).eq('is_default', true);
  checkError(error);
};

class AddressRepository {
  async getAddresses(userId) {
    const { data, error } = await supabase
      .from('addresses').select(COLUMNS)
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at');
    checkError(error);
    return data;
  }

  async getAddressById(userId, id) {
    const { data, error } = await supabase
      .from('addresses').select(COLUMNS)
      .eq('id', id).eq('user_id', userId)
      .maybeSingle();
    checkError(error);
    return data ?? false;
  }

  async addAddress(userId, address) {
    const existing = await this.getAddresses(userId);
    // alamat pertama otomatis jadi alamat utama
    const isDefault = existing.length === 0 || address.isDefault === true;
    if (isDefault) await clearDefault(userId);

    const { data, error } = await supabase
      .from('addresses')
      .insert({ ...toRow(address), user_id: userId, is_default: isDefault })
      .select(COLUMNS)
      .single();
    checkError(error);
    return data;
  }

  async updateAddress(userId, id, changes) {
    const address = await this.getAddressById(userId, id);
    if (!address) return false;
    if (changes.isDefault) await clearDefault(userId);

    const { data, error } = await supabase
      .from('addresses').update(toRow(changes))
      .eq('id', id).eq('user_id', userId)
      .select(COLUMNS)
      .single();
    checkError(error);
    return data;
  }

  async deleteAddress(userId, id) {
    const { data, error } = await supabase
      .from('addresses').delete()
      .eq('id', id).eq('user_id', userId)
      .select('id')
      .maybeSingle();
    checkError(error);
    return data ?? false;
  }
}

export default AddressRepository;
