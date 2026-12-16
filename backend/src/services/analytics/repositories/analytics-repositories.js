import supabase from '../../../utils/supabase.js';

class AnalyticsRepository {
  async addPageView({ visitorId, path }) {
    const { error } = await supabase
      .from('page_views')
      .insert({ visitor_id: visitorId, path });
    if (error) throw error;
  }

  async getVisitorStats(days) {
    const { data, error } = await supabase.rpc('visitor_stats', { p_days: days });
    if (error) throw error;
    return data;
  }
}

export default AnalyticsRepository;
