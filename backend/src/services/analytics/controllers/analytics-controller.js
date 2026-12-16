import AnalyticsRepository from '../repositories/analytics-repositories.js';
import response from '../../../utils/response.js';

const analyticsRepository = new AnalyticsRepository();
const DAYS = 30;

export const createPageView = async (req, res) => {
  await analyticsRepository.addPageView(req.validated);

  return response(res, 201, 'Kunjungan dicatat', null);
};

export const getVisitorStats = async (req, res) => {
  const visitors = await analyticsRepository.getVisitorStats(DAYS);

  return response(res, 200, 'Statistik pengunjung', { visitors });
};
