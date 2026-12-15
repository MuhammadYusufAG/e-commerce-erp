// Label dan warna untuk setiap status pesanan. Nama status mengikuti database.
export const ORDER_STATUS = {
  'menunggu_pembayaran': ['Menunggu pembayaran', 'bg-amber-100 text-amber-800'],
  'menunggu_verifikasi': ['Bukti bayar sedang diperiksa', 'bg-accent-soft text-accent'],
  'diproses': ['Diproses', 'bg-accent-soft text-accent'],
  'dikirim': ['Dikirim', 'bg-accent-soft text-accent'],
  'selesai': ['Selesai', 'bg-green-100 text-green-800'],
  'dibatalkan': ['Dibatalkan', 'bg-neutral-200 text-neutral-600'],
};

export const statusOf = (status) => ORDER_STATUS[status] ?? [status, 'bg-neutral-200 text-neutral-600'];
