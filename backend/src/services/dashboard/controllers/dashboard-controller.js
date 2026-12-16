import DashboardRepository from '../repositories/dashboard-repositories.js';
import response from '../../../utils/response.js';

const dashboardRepository = new DashboardRepository();

export const getDashboard = async (req, res) => {
  const dashboard = await dashboardRepository.getDashboard();

  return response(res, 200, 'Ringkasan dashboard', { dashboard });
};
