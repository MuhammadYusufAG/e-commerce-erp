/**
 * formatRupiah(89000) menghasilkan "Rp 89.000"
 */
export const formatRupiah = (amount) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}).format(amount);
