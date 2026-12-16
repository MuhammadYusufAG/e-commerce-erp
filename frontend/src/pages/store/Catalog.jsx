import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import ProductCard from '../../components/ProductCard.jsx';
import { CatalogSkeleton } from '../../components/Skeleton.jsx';

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/products'), api('/categories')])
      .then(([productData, categoryData]) => {
        setProducts(productData.products);
        setCategories(categoryData.categories);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  const shown = categoryId
    ? products.filter((product) => product.category?.id === categoryId)
    : products;
  const filters = [{ id: '', name: 'Semua' }, ...categories];

  if (isLoading) return <CatalogSkeleton />;
  if (error) return <p role="alert">{error}</p>;

  return (
    <>
      <h1 className="text-3xl font-semibold">Katalog</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            aria-pressed={categoryId === filter.id}
            onClick={() => setCategoryId(filter.id)}
            className={`rounded-full px-4 py-2 text-sm ${categoryId === filter.id ? 'bg-accent text-white' : 'bg-white'}`}
          >
            {filter.name}
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="mt-6 text-neutral-500">Belum ada produk.</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </>
  );
}
