import bcrypt from 'bcryptjs';
import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

// password_hash sengaja tidak pernah ikut diambil untuk ditampilkan
const PUBLIC_COLUMNS = 'id, name, email, phone, role, created_at';
const SALT_ROUNDS = 10;
const UNIQUE_VIOLATION = '23505';

class UserRepository {
  // role hanya diisi oleh super admin lewat /admin/users; pendaftaran biasa memakai bawaan database (pelanggan)
  async addUser({ name, email, password, phone, role }) {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const { data, error } = await supabase
      .from('users')
      .insert({ name, email, phone, role, password_hash: passwordHash })
      .select(PUBLIC_COLUMNS)
      .single();

    if (error?.code === UNIQUE_VIOLATION) {
      throw new InvariantError('Email sudah terdaftar');
    }
    if (error) throw error;
    return data;
  }

  async getUserById(id) {
    const { data, error } = await supabase
      .from('users')
      .select(PUBLIC_COLUMNS)
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ?? false;
  }

  async updateUser(id, changes) {
    const { data, error } = await supabase
      .from('users')
      .update(changes)
      .eq('id', id)
      .select(PUBLIC_COLUMNS)
      .maybeSingle();
    if (error) throw error;
    return data ?? false;
  }

  async verifyPassword(id, password) {
    const { data, error } = await supabase
      .from('users')
      .select('password_hash')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? bcrypt.compare(password, data.password_hash) : false;
  }

  async updatePassword(id, password) {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const { error } = await supabase
      .from('users')
      .update({ password_hash: passwordHash })
      .eq('id', id);
    if (error) throw error;
  }

  async verifyUserCredential(email, password) {
    const { data, error } = await supabase
      .from('users')
      .select('id, password_hash, is_active')
      .eq('email', email)
      .maybeSingle();
    if (error) throw error;
    if (!data || !data.is_active) return false;

    const match = await bcrypt.compare(password, data.password_hash);
    return match ? data.id : false;
  }

  async getUserRole(id) {
    const { data, error } = await supabase
      .from('users')
      .select('role, is_active')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data?.is_active ? data.role : false;
  }
}

export default UserRepository;
