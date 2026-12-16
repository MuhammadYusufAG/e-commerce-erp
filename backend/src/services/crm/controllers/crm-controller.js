import { z } from 'zod';
import CrmRepository from '../repositories/crm-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const crmRepository = new CrmRepository();
const isId = (id) => z.uuid().safeParse(id).success;

export const getLeads = async (req, res) => {
  const leads = await crmRepository.getLeads();

  return response(res, 200, 'Daftar calon pelanggan', { leads });
};

export const createLead = async (req, res) => {
  await crmRepository.verifyNewContact(req.validated);
  const lead = await crmRepository.addLead(req.validated);

  return response(res, 201, 'Calon pelanggan ditambahkan', { lead });
};

export const updateLead = async (req, res) => {
  if (isId(req.params.id)) {
    await crmRepository.verifyNewContact(req.validated, req.params.id);
  }
  const lead = isId(req.params.id) && await crmRepository.updateLead(req.params.id, req.validated);
  if (!lead) {
    throw new NotFoundError('Calon pelanggan tidak ditemukan');
  }

  return response(res, 200, 'Data diubah', { lead });
};

export const deleteLead = async (req, res) => {
  const lead = isId(req.params.id) && await crmRepository.deleteLead(req.params.id);
  if (!lead) {
    throw new NotFoundError('Calon pelanggan tidak ditemukan');
  }

  return response(res, 200, 'Calon pelanggan dihapus', null);
};

const listInteractions = (column) => async (req, res) => {
  if (!isId(req.params.id)) {
    throw new NotFoundError('Data tidak ditemukan');
  }
  const interactions = await crmRepository.getInteractions(column, req.params.id);

  return response(res, 200, 'Riwayat kontak', { interactions });
};

export const getLeadInteractions = listInteractions('lead_id');
export const getCustomerInteractions = listInteractions('user_id');

export const createInteraction = async (req, res) => {
  const { userId } = req.validated;
  if (userId && !await crmRepository.isCustomer(userId)) {
    throw new NotFoundError('Pelanggan tidak ditemukan');
  }
  const interaction = await crmRepository.addInteraction(req.validated, req.user.id);

  return response(res, 201, 'Catatan disimpan', { interaction });
};
