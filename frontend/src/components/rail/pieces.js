const COLORS = {
  hitam: { label: 'Hitam', hex: '#1f1f1f' },
  krem: { label: 'Krem', hex: '#e8dcc0' },
  gading: { label: 'Putih gading', hex: '#faf7ef' },
  lavender: { label: 'Lavender', hex: '#b7a9d1' },
  putih: { label: 'Putih', hex: '#ffffff' },
  sage: { label: 'Hijau sage', hex: '#9caf94' },
  abu: { label: 'Abu tua', hex: '#4a4d50' },
  biru: { label: 'Biru', hex: '#4a6fa5' },
  coklat: { label: 'Coklat', hex: '#8b6a4e' },
  marun: { label: 'Marun', hex: '#7a2e3a' },
  navy: { label: 'Navy', hex: '#26335c' },
};

export const CATEGORIES = ['Semua', 'Kaos', 'Luaran', 'Kemeja', 'Tank top'];

// Data dan gambar sementara, nanti diganti produk dari database
export const PIECES = [
  ['kaos', 'Kaos polos', 'Kaos', 89000, ['hitam', 'krem']],
  ['tanktop', 'Tank top', 'Tank top', 69000, ['krem', 'hitam']],
  ['hoodie', 'Hoodie', 'Luaran', 199000, ['gading', 'hitam']],
  ['lavender', 'Kaos lengan pendek', 'Kaos', 95000, ['lavender', 'putih']],
  ['oversize', 'Kaos oversize', 'Kaos', 129000, ['sage', 'abu']],
  ['kemeja', 'Kemeja', 'Kemeja', 159000, ['biru', 'putih']],
  ['jaket', 'Jaket', 'Luaran', 249000, ['coklat', 'hitam']],
  ['panjang', 'Kaos lengan panjang', 'Kaos', 109000, ['marun', 'abu']],
  ['sweater', 'Sweater', 'Luaran', 179000, ['navy', 'krem']],
].map(([id, name, category, price, colorKeys]) => ({
  id,
  name,
  category,
  price,
  colors: colorKeys.map((key) => ({
    key,
    ...COLORS[key],
    images: {
      depan: `/rail/${id}-${key}-depan.svg`,
      serong: `/rail/${id}-${key}-serong.svg`,
      belakang: `/rail/${id}-${key}-belakang.svg`,
    },
  })),
}));
