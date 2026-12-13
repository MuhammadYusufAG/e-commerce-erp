import AddressRepository from '../repositories/address-repositories.js';
import response from '../../../utils/response.js';
import NotFoundError from '../../../exceptions/not-found-error.js';

const addressRepository = new AddressRepository();

export const getAddresses = async (req, res) => {
  const addresses = await addressRepository.getAddresses(req.user.id);

  return response(res, 200, 'Daftar alamat', { addresses });
};

export const createAddress = async (req, res) => {
  const address = await addressRepository.addAddress(req.user.id, req.validated);

  return response(res, 201, 'Alamat berhasil ditambahkan', { address });
};

export const updateAddress = async (req, res) => {
  const address = await addressRepository.updateAddress(req.user.id, req.params.id, req.validated);
  if (!address) {
    throw new NotFoundError('Alamat tidak ditemukan');
  }

  return response(res, 200, 'Alamat berhasil diubah', { address });
};

export const deleteAddress = async (req, res) => {
  const address = await addressRepository.deleteAddress(req.user.id, req.params.id);
  if (!address) {
    throw new NotFoundError('Alamat tidak ditemukan');
  }

  return response(res, 200, 'Alamat berhasil dihapus');
};
