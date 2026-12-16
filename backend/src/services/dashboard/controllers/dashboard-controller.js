import DashboardRepository from '../repositories/dashboard-repositories.js';
import response from '../../../utils/response.js';

const dashboardRepository = new DashboardRepository();

export const getDashboard = async (req, res) => {
  const dashboard = await dashboardRepository.getDashboard();

  // angka uang hanya untuk super admin dan keuangan, dibuang di server
  if (!['super_admin', 'admin_keuangan'].includes(req.user.role)) {
    dashboard.revenue = null;
    dashboard.categories = [];
    dashboard.paymentMix = null;
    dashboard.topProducts = dashboard.topProducts.map(({ name, qty }) => ({ name, qty }));
  }

  return response(res, 200, 'Ringkasan dashboard', { dashboard });
};
