import SettingsRepository from '../repositories/settings-repositories.js';
import response from '../../../utils/response.js';

const settingsRepository = new SettingsRepository();

export const getSettings = async (req, res) => {
  const store = await settingsRepository.getStore();

  return response(res, 200, 'Pengaturan toko', { store });
};

export const updateSettings = async (req, res) => {
  const store = await settingsRepository.saveStore(req.validated);

  return response(res, 200, 'Pengaturan toko disimpan', { store });
};
