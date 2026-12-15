// Produk uji seharga Rp 1.000 dan ongkir gratis, untuk mencoba checkout dan scan QRIS dengan nominal kecil.
// Tidak tampil di gantungan beranda, hanya di katalog.
// Jalankan dari folder backend: node scripts/seed-uji.js (aman dijalankan ulang)
import 'dotenv/config';
import supabase from '../src/utils/supabase.js';

const check = (label, { data, error }) => {
  if (error) throw new Error(`${label}: ${error.message}`);
  return data;
};

const category = check('kategori', await supabase
  .from('categories')
  .upsert({ name: 'Kaos', slug: 'kaos' }, { onConflict: 'slug' })
  .select('id')
  .single());

const product = check('produk', await supabase
  .from('products')
  .upsert({
    category_id: category.id,
    name: 'Kaos Uji Coba',
    slug: 'kaos-uji-coba',
    description: 'Produk khusus uji coba pembayaran dengan nominal kecil.',
    price: 1000,
    gender: 'unisex',
    show_on_rail: false,
  }, { onConflict: 'slug' })
  .select('id, name, slug, price')
  .single());

check('varian', await supabase
  .from('product_variants')
  .upsert({
    product_id: product.id,
    sku: 'UJI-HIT-M',
    size: 'M',
    color: 'Hitam',
    stock: 20,
  }, { onConflict: 'sku', ignoreDuplicates: true }));

check('foto', await supabase
  .from('product_images')
  .upsert({
    product_id: product.id,
    color: 'Hitam',
    view: 'depan',
    url: '/rail/kaos-hitam-depan.webp',
  }, { onConflict: 'product_id,color,view', ignoreDuplicates: true }));

// Ongkir gratis untuk uji coba. Tabel ini tidak punya kolom unik, jadi dicek dulu supaya tidak dobel.
// Nonaktifkan (is_active = false) sebelum toko dipakai pembeli sungguhan.
const FREE_SHIPPING = { name: 'Gratis', area: 'Uji coba', cost: 0 };
const existing = check('ongkir', await supabase
  .from('shipping_methods').select('id')
  .eq('name', FREE_SHIPPING.name).eq('area', FREE_SHIPPING.area)
  .maybeSingle());
if (!existing) {
  check('ongkir', await supabase.from('shipping_methods').insert(FREE_SHIPPING));
}

console.log(`Selesai: ${product.name} (/produk/${product.slug}) Rp ${product.price}, ongkir ${FREE_SHIPPING.name} (${FREE_SHIPPING.area}) Rp 0`);
