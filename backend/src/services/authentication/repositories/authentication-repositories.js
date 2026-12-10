import { createHash } from 'node:crypto';
import supabase from '../../../utils/supabase.js';

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

class AuthenticationRepository {
  async addRefreshToken(token, userId) {
    const { error } = await supabase
      .from('authentications')
      .insert({ token_hash: hashToken(token), user_id: userId });
    if (error) throw error;
  }

  async deleteAllByUserId(userId) {
    const { error } = await supabase
      .from('authentications')
      .delete()
      .eq('user_id', userId);
    if (error) throw error;
  }

  async verifyRefreshToken(token) {
    const { data, error } = await supabase
      .from('authentications')
      .select('token_hash')
      .eq('token_hash', hashToken(token))
      .maybeSingle();
    if (error) throw error;
    return data ?? false;
  }

  async deleteRefreshToken(token) {
    const { error } = await supabase
      .from('authentications')
      .delete()
      .eq('token_hash', hashToken(token));
    if (error) throw error;
  }
}

export default AuthenticationRepository;
