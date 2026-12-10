import { createClient } from '@supabase/supabase-js';

const options = {
  auth: {
    persistSession: false,    // jangan simpan sesi login
    autoRefreshToken: false,  // jangan perbarui token otomatis
  },
};

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  options,
);

export default supabase;
