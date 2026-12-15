import axios from 'axios';

// Semua permintaan diarahkan ke /api, lalu Vite meneruskannya ke Express
const http = axios.create({ baseURL: '/api' });

/**
 * Memanggil API backend lewat proxy /api.
 * Mengembalikan isi data, atau melempar Error berisi pesan dari server.
 * options tetap memakai bentuk { method, headers, body } supaya halaman lain tidak perlu diubah.
 */
export const api = async (path, options = {}) => {
  try {
    const response = await http.request({
      url: path,
      method: options.method ?? 'GET',
      headers: options.headers,
      data: options.body,
    });
    return response.data.data;
  } catch (err) {
    // axios melempar error untuk status 4xx/5xx; pesan server ada di err.response.data
    const error = new Error(err.response?.data?.message || 'Server tidak bisa dihubungi');
    error.status = err.response?.status;
    throw error;
  }
};
