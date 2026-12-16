import supabase from '../../../utils/supabase.js';
import slugify from '../../../utils/slugify.js';
import InvariantError from '../../../exceptions/invariant-error.js';
import { randomUUID } from 'node:crypto';

const COLUMNS = `id, name, slug, description, price, discount_percent, final_price, gender, show_on_rail, is_active,
  category:categories(id, name),
  variants:product_variants(id, sku, size, color, stock),
  images:product_images(id, color, view, url)`;

// mengubah kode error PostgreSQL menjadi pesan yang dimengerti
const checkError = (error) => {
  if (!error) return;
  if (error.code === '23505') throw new InvariantError('Nama produk, SKU, atau varian sudah ada');
  if (error.code === '23503') throw new InvariantError('Kategori atau produk tidak ditemukan');
  if (error.code === '22P02') throw new InvariantError('Format id tidak valid');
  throw error;
};

const toRow = ({ categoryId, name, description, price, gender, showOnRail, isActive }) => ({
  category_id: categoryId,
  name,
  slug: name && slugify(name),
  description,
  price,
  gender,
  show_on_rail: showOnRail,
  is_active: isActive,
});

class ProductRepository {
  async addProduct(product) {
    const { data, error } = await supabase
      .from('products').insert(toRow(product)).select(COLUMNS).single();
    checkError(error);
    return data;
  }

  async getProducts() {
    const { data, error } = await supabase
      .from('products').select(COLUMNS)
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    checkError(error);
    return data;
  }

  // admin melihat semua produk, termasuk yang disembunyikan
  async getAllProducts() {
    const { data, error } = await supabase
      .from('products').select(`${COLUMNS}, created_at`)
      .order('created_at', { ascending: false });
    checkError(error);
    return data;
  }

  async getProductBySlug(slug) {
    const { data, error } = await supabase
      .from('products').select(COLUMNS)
      .eq('slug', slug).eq('is_active', true)
      .maybeSingle();
    checkError(error);
    return data ?? false;
  }

  async updateProduct(id, changes) {
    const { data, error } = await supabase
      .from('products').update(toRow(changes)).eq('id', id).select(COLUMNS).maybeSingle();
    checkError(error);
    return data ?? false;
  }

  async addVariant(productId, { sku, size, color, stock, minStock }) {
    const { data, error } = await supabase
      .from('product_variants')
      .insert({ product_id: productId, sku, size, color, stock, min_stock: minStock })
      .select('id, sku, size, color, stock, min_stock')
      .single();
    checkError(error);
    return data;
  }

  async addImage(productId, file, { color, view }) {
    const extension = file.mimetype.split('/')[1];
    const path = `${productId}/${randomUUID()}.${extension}`;
    const bucket = supabase.storage.from('products');

    const upload = await bucket.upload(path, file.buffer, { contentType: file.mimetype });
    if (upload.error) throw upload.error;

    const url = bucket.getPublicUrl(path).data.publicUrl;
    const { data, error } = await supabase
      .from('product_images')
      .insert({ product_id: productId, color, view, url })
      .select('id, color, view, url')
      .single();

    if (error) {
      // gagal dicatat, filenya dibuang
      await bucket.remove([path]);
      if (error.code === '23505') throw new InvariantError('Foto warna dan sisi ini sudah ada');
      checkError(error);
    }
    return data;
  }

  // Hapus permanen hanya untuk produk yang belum pernah dipesan.
  // Produk yang sudah ada di pesanan cukup disembunyikan supaya riwayat pesanan tetap utuh.
  async deleteProduct(id) {
    const { data: product, error } = await supabase
      .from('products').select('id, variants:product_variants(id), images:product_images(url)')
      .eq('id', id).maybeSingle();
    checkError(error);
    if (!product) return false;

    const variantIds = product.variants.map((variant) => variant.id);
    if (variantIds.length > 0) {
      const ordered = await supabase
        .from('order_items').select('id', { count: 'exact', head: true })
        .in('variant_id', variantIds);
      checkError(ordered.error);
      if (ordered.count > 0) {
        throw new InvariantError('Produk ini sudah pernah dipesan, jadi tidak bisa dihapus. Sembunyikan saja dari toko supaya riwayat pesanan tetap utuh.');
      }

      // riwayat stok manual (misalnya stok awal) ikut dihapus; catatan keuangannya tetap ada
      const movements = await supabase.from('stock_movements').delete().in('variant_id', variantIds);
      checkError(movements.error);
    }

    // varian, foto, dan isi keranjang ikut terhapus (on delete cascade)
    const removed = await supabase.from('products').delete().eq('id', id);
    checkError(removed.error);

    const paths = product.images.map((image) => this.storagePath(image.url)).filter(Boolean);
    if (paths.length > 0) await supabase.storage.from('products').remove(paths);
    return true;
  }

  // lokasi file di bucket products; foto contoh (/rail/...) bukan dari storage
  storagePath(url) {
    const marker = '/storage/v1/object/public/products/';
    const index = url.indexOf(marker);
    return index === -1 ? null : url.slice(index + marker.length);
  }

  async deleteImage(productId, imageId) {
    const { data, error } = await supabase
      .from('product_images').delete()
      .eq('id', imageId).eq('product_id', productId)
      .select('url')
      .maybeSingle();
    checkError(error);
    if (!data) return false;

    const path = this.storagePath(data.url);
    if (path) await supabase.storage.from('products').remove([path]);
    return true;
  }
}

export default ProductRepository;
