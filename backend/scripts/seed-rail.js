// Mengisi database dengan baju yang tampil di gantungan beranda.
// Jalankan dari folder backend: node scripts/seed-rail.js
// Aman dijalankan ulang: data yang sudah ada tidak digandakan, dan stok varian lama tidak ditimpa.
import 'dotenv/config';
import supabase from '../src/utils/supabase.js';
import { PIECES } from '../../frontend/src/components/rail/pieces.js';

const SIZES = ['S', 'M', 'L', 'XL'];

// Kode singkat untuk SKU, contoh KPL-HIT-M
const CODES = {
  kaos: 'KPL',
  tanktop: 'TNK',
  hoodie: 'HDE',
  blus: 'BLS',
  oversize: 'KOV',
  kemeja: 'KMJ',
  jaket: 'JKT',
  panjang: 'KLP',
  sweater: 'SWT',
};

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const check = (label, { data, error }) => {
  if (error) throw new Error(`${label}: ${error.message}`);
  return data;
};

// Stok contoh yang tetap sama setiap dijalankan; sebagian kecil sengaja habis
const sampleStock = (pieceIndex, colorIndex, sizeIndex) => {
  if ((pieceIndex + colorIndex + sizeIndex) % 11 === 0) return 0;
  return ((pieceIndex * 7 + colorIndex * 5 + sizeIndex * 3) % 13) + 3;
};

// 1. Kategori
const categoryNames = [...new Set(PIECES.map((piece) => piece.category))];
const categories = check('kategori', await supabase
  .from('categories')
  .upsert(categoryNames.map((name) => ({ name, slug: slugify(name) })), { onConflict: 'slug' })
  .select('id, name'));
const categoryId = Object.fromEntries(categories.map((item) => [item.name, item.id]));

// 2. Produk
const products = check('produk', await supabase
  .from('products')
  .upsert(PIECES.map((piece) => ({
    category_id: categoryId[piece.category],
    name: piece.name,
    slug: piece.slug,
    description: `${piece.name} berbahan katun pilihan, nyaman dipakai setiap hari.`,
    price: piece.price,
    gender: piece.id === 'blus' ? 'wanita' : 'unisex',
    show_on_rail: true,
  })), { onConflict: 'slug' })
  .select('id, slug'));
const productId = Object.fromEntries(products.map((item) => [item.slug, item.id]));

// 3. Varian (warna x ukuran) dan 4. foto
const variants = [];
const images = [];
PIECES.forEach((piece, pieceIndex) => {
  piece.colors.forEach((color, colorIndex) => {
    SIZES.forEach((size, sizeIndex) => {
      variants.push({
        product_id: productId[piece.slug],
        sku: `${CODES[piece.id]}-${color.key.slice(0, 3).toUpperCase()}-${size}`,
        size,
        color: color.label,
        stock: sampleStock(pieceIndex, colorIndex, sizeIndex),
      });
    });
    Object.entries(color.images).forEach(([view, url]) => {
      images.push({ product_id: productId[piece.slug], color: color.label, view, url });
    });
  });
});

check('varian', await supabase
  .from('product_variants')
  .upsert(variants, { onConflict: 'sku', ignoreDuplicates: true }));
check('foto', await supabase
  .from('product_images')
  .upsert(images, { onConflict: 'product_id,color,view', ignoreDuplicates: true }));

console.log(`Selesai: ${categories.length} kategori, ${products.length} produk, ${variants.length} varian, ${images.length} foto`);
