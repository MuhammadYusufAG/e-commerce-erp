import FinanceRepository from '../repositories/finance-repositories.js';
import response from '../../../utils/response.js';
import InvariantError from '../../../exceptions/invariant-error.js';
import { periodSchema } from '../validator/schema.js';

const financeRepository = new FinanceRepository();

// periode ada di URL (?from=&to=), jadi dicek di sini
const readPeriod = (query) => {
  const result = periodSchema.safeParse(query);
  if (!result.success) {
    throw new InvariantError(result.error.issues[0].message);
  }
  return result.data;
};

export const getSummary = async (req, res) => {
  const summary = await financeRepository.getSummary(readPeriod(req.query));

  return response(res, 200, 'Ringkasan keuangan', { summary });
};

export const getEntries = async (req, res) => {
  const entries = await financeRepository.getEntries(readPeriod(req.query));

  return response(res, 200, 'Daftar transaksi', { entries });
};

export const createEntry = async (req, res) => {
  const entry = await financeRepository.addEntry(req.validated);

  return response(res, 201, 'Transaksi dicatat', { entry });
};
