import supabase from '../../../utils/supabase.js';
import InvariantError from '../../../exceptions/invariant-error.js';

const COLUMNS = 'id, name, slug, image_url, is_active';

// "Kaos Kaki" menjadi "kaos-kaki"
const slugify = (text) => text
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

class CategoryRepository {
  async addCategory({ name }) {
    const { data, error } = await supabase
      .from('categories')
      .insert({ name, slug: slugify(name) })
      .select(COLUMNS)
      .single();

    if (error?.code === '23505') throw new InvariantError('Kategori sudah ada');
    if (error) throw error;
    return data;
  }

  async getCategories() {
    const { data, error } = await supabase
      .from('categories')
      .select(COLUMNS)
      .eq('is_active', true)
      .order('name');
    if (error) throw error;
    return data;
  }

  // untuk admin: termasuk yang nonaktif, beserta jumlah produknya
  async getAllCategories() {
    const { data, error } = await supabase
      .from('categories')
      .select(`${COLUMNS}, products(count)`)
      .order('name');
    if (error) throw error;
    return data.map(({ products, ...category }) => ({ ...category, productCount: products[0]?.count ?? 0 }));
  }

  async updateCategory(id, { name, isActive }) {
    const { data, error } = await supabase
      .from('categories')
      .update({ name, slug: name && slugify(name), is_active: isActive })
      .eq('id', id)
      .select(COLUMNS)
      .maybeSingle();

    // format id salah
    if (error?.code === '22P02') return false;
    if (error?.code === '23505') throw new InvariantError('Kategori sudah ada');
    if (error) throw error;
    return data ?? false;
  }
}

export default CategoryRepository;
