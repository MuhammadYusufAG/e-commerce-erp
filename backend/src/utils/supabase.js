import { createClient } from '@supabase/supabase-js';

const options = {
  auth: {
    // jangan simpan sesi login
    persistSession: false,
    // jangan perbarui token otomatis
    autoRefreshToken: false,
  },
};

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  options,
);

export default supabase;
