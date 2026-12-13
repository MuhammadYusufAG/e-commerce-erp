/**
 * Memanggil API backend lewat proxy /api.
 * Mengembalikan isi data, atau melempar Error berisi pesan dari server.
 */
export const api = async (path, options) => {
  const response = await fetch(`/api${path}`, options);
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || 'Server tidak bisa dihubungi');
  }
  return body.data;
};
