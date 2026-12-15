const COLORS = {
  hitam: { label: 'Hitam', hex: '#1f1f1f' },
  krem: { label: 'Krem', hex: '#e8dcc0' },
  gading: { label: 'Putih gading', hex: '#faf7ef' },
  lavender: { label: 'Lavender', hex: '#b7a9d1' },
  pink: { label: 'Merah muda', hex: '#d9a7aa' },
  putih: { label: 'Putih', hex: '#ffffff' },
  sage: { label: 'Hijau sage', hex: '#9caf94' },
  abu: { label: 'Abu tua', hex: '#4a4d50' },
  biru: { label: 'Biru', hex: '#4a6fa5' },
  coklat: { label: 'Coklat', hex: '#8b6a4e' },
  marun: { label: 'Marun', hex: '#7a2e3a' },
  navy: { label: 'Navy', hex: '#26335c' },
};

// Foto asli (.webp) yang sudah ada per tampak; sisanya memakai gambar sementara (.svg)
const ALL_VIEWS = ['depan', 'serong', 'belakang'];
const PHOTOS = {
  'kaos-hitam': ALL_VIEWS,
  'kaos-krem': ALL_VIEWS,
  'kaos-putih': ALL_VIEWS,
  'kaos-navy': ALL_VIEWS,
  'kaos-sage': ALL_VIEWS,
  'kaos-marun': ALL_VIEWS,
  'tanktop-hitam': ALL_VIEWS,
  'tanktop-krem': ALL_VIEWS,
  'tanktop-putih': ALL_VIEWS,
  'tanktop-navy': ALL_VIEWS,
  'tanktop-sage': ALL_VIEWS,
  'tanktop-marun': ALL_VIEWS,
  'hoodie-gading': ALL_VIEWS,
  'hoodie-hitam': ALL_VIEWS,
  'hoodie-abu': ALL_VIEWS,
  'hoodie-navy': ALL_VIEWS,
  'hoodie-sage': ALL_VIEWS,
  'hoodie-marun': ALL_VIEWS,
  'kemeja-biru': ALL_VIEWS,
  'kemeja-putih': ALL_VIEWS,
  'kemeja-hitam': ALL_VIEWS,
  'kemeja-krem': ALL_VIEWS,
  'kemeja-navy': ALL_VIEWS,
  'kemeja-sage': ALL_VIEWS,
  'oversize-sage': ALL_VIEWS,
  'oversize-abu': ALL_VIEWS,
  'oversize-hitam': ALL_VIEWS,
  'oversize-krem': ALL_VIEWS,
  'oversize-putih': ALL_VIEWS,
  'oversize-navy': ALL_VIEWS,
  'jaket-coklat': ALL_VIEWS,
  'jaket-hitam': ALL_VIEWS,
  'jaket-navy': ALL_VIEWS,
  'jaket-sage': ALL_VIEWS,
  'jaket-krem': ALL_VIEWS,
  'jaket-abu': ALL_VIEWS,
  'blus-lavender': ALL_VIEWS,
  'blus-putih': ALL_VIEWS,
  'blus-hitam': ALL_VIEWS,
  'blus-pink': ALL_VIEWS,
  'blus-krem': ALL_VIEWS,
  'blus-sage': ALL_VIEWS,
  'panjang-marun': ALL_VIEWS,
  'panjang-abu': ALL_VIEWS,
  'panjang-hitam': ALL_VIEWS,
  'panjang-putih': ALL_VIEWS,
  'panjang-krem': ALL_VIEWS,
  'panjang-navy': ALL_VIEWS,
  'sweater-navy': ALL_VIEWS,
  'sweater-krem': ALL_VIEWS,
  'sweater-hitam': ALL_VIEWS,
  'sweater-abu': ALL_VIEWS,
  'sweater-sage': ALL_VIEWS,
  'sweater-marun': ALL_VIEWS,
};

export const CATEGORIES = ['Semua', 'Kaos', 'Luaran', 'Kemeja', 'Blus', 'Tank top'];

// Baju di gantungan. slug sama dengan produk di database (diisi oleh backend/scripts/seed-rail.js),
// jadi panel bisa mengambil stok dan id varian untuk keranjang.
export const PIECES = [
  ['kaos', 'kaos-polos', 'Kaos polos', 'Kaos', 89000, ['hitam', 'krem', 'putih', 'navy', 'sage', 'marun']],
  ['tanktop', 'tank-top', 'Tank top', 'Tank top', 69000, ['hitam', 'krem', 'putih', 'navy', 'sage', 'marun']],
  ['hoodie', 'hoodie', 'Hoodie', 'Luaran', 199000, ['gading', 'hitam', 'abu', 'navy', 'sage', 'marun']],
  ['blus', 'blus-lengan-balon', 'Blus lengan balon', 'Blus', 119000, ['lavender', 'putih', 'hitam', 'pink', 'krem', 'sage']],
  ['oversize', 'kaos-oversize', 'Kaos oversize', 'Kaos', 129000, ['sage', 'abu', 'hitam', 'krem', 'putih', 'navy']],
  ['kemeja', 'kemeja', 'Kemeja', 'Kemeja', 159000, ['biru', 'putih', 'hitam', 'krem', 'navy', 'sage']],
  ['jaket', 'jaket', 'Jaket', 'Luaran', 249000, ['coklat', 'hitam', 'navy', 'sage', 'krem', 'abu']],
  ['panjang', 'kaos-lengan-panjang', 'Kaos lengan panjang', 'Kaos', 109000, ['marun', 'abu', 'hitam', 'putih', 'krem', 'navy']],
  ['sweater', 'sweater', 'Sweater', 'Luaran', 179000, ['navy', 'krem', 'hitam', 'abu', 'sage', 'marun']],
].map(([id, slug, name, category, price, colorKeys]) => ({
  id,
  slug,
  name,
  category,
  price,
  colors: colorKeys.map((key) => {
    const photos = PHOTOS[`${id}-${key}`] ?? [];
    const image = (view) => `/rail/${id}-${key}-${view}.${photos.includes(view) ? 'webp' : 'svg'}`;
    // Versi kecil (360 px) untuk rel, supaya beranda cepat dimuat; foto besar untuk panel detail
    const thumb = (view) => (photos.includes(view) ? `/rail/kecil/${id}-${key}-${view}.webp` : image(view));

    return {
      key,
      ...COLORS[key],
      // Jarak lengkung kait dari atas gambar, dibanding lebar gambar
      hook: photos.includes('depan') ? 0.095 : 0.055,
      // Di tali: serong berputar ke depan, kalau keduanya foto asli atau keduanya sementara
      railTurns: photos.includes('serong') === photos.includes('depan'),
      images: { depan: image('depan'), serong: image('serong'), belakang: image('belakang') },
      thumbs: { depan: thumb('depan'), serong: thumb('serong') },
    };
  }),
}));

// Isi tali: tiap warna digantung sebagai satu baju, diselang-seling per putaran warna
const rounds = Math.max(...PIECES.map((piece) => piece.colors.length));
export const RAIL_ENTRIES = Array.from({ length: rounds }, (_, round) => PIECES
  .filter((piece) => piece.colors[round])
  .map((piece) => ({ ...piece, id: `${piece.id}-${piece.colors[round].key}`, colorKey: piece.colors[round].key })))
  .flat();
