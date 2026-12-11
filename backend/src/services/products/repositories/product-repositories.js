import supabase from '../../../utils/supabase.js';
import slugify from '../../../utils/slugify.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const COLUMNS = `id, name, slug, description, price, gender, show_on_rail, is_active,
  category:categories(id, name),
  variants:product_variants(id, sku, size, color, stock)`;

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
}

export default ProductRepository;
