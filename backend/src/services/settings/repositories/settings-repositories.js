import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

// kode error saat tabelnya belum dibuat di Supabase
const isMissingTable = (error) => error?.code === 'PGRST205' || error?.code === '42P01';

class SettingsRepository {
  // null = belum pernah disimpan, frontend memakai data bawaan
  async getStore() {
    const { data, error } = await supabase
      .from('site_settings').select('value').eq('key', 'store').maybeSingle();
    if (isMissingTable(error)) return null;
    if (error) throw error;
    return data?.value ?? null;
  }

  async saveStore(store) {
    const { data, error } = await supabase
      .from('site_settings')
      .upsert({ key: 'store', value: store, updated_at: new Date().toISOString() })
      .select('value')
      .single();
    if (isMissingTable(error)) {
      throw new InvariantError('Tabel site_settings belum dibuat. Jalankan database/011-site-settings.sql di Supabase.');
    }
    if (error) throw error;
    return data.value;
  }
}

export default SettingsRepository;
