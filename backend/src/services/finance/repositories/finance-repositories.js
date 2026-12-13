import supabase from '../../../utils/supabase.js';

const COLUMNS = 'id, type, category, amount, note, entry_date';

class FinanceRepository {
  async getEntries({ from, to }) {
    let query = supabase.from('finance_entries').select(COLUMNS)
      .order('entry_date', { ascending: false });
    if (from) query = query.gte('entry_date', from);
    if (to) query = query.lte('entry_date', to);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async getSummary(period) {
    const entries = await this.getEntries(period);
    const sum = (type) => entries
      .filter((entry) => entry.type === type)
      .reduce((total, entry) => total + entry.amount, 0);

    const income = sum('pemasukan');
    const expense = sum('pengeluaran');
    return { income, expense, profit: income - expense };
  }

  async addEntry({ type, category, amount, note, entryDate }) {
    const { data, error } = await supabase
      .from('finance_entries')
      .insert({ type, category, amount, note, entry_date: entryDate })
      .select(COLUMNS)
      .single();
    if (error) throw error;
    return data;
  }
}

export default FinanceRepository;
