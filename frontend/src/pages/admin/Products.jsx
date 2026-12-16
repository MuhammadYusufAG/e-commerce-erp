import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../auth/auth-context.js';
import { formatRupiah } from '../../utils/format.js';

const FILTERS = [
  ['semua', 'Semua'],
  ['tampil', 'Tampil di toko'],
  ['sembunyi', 'Disembunyikan'],
];

const frontImage = (product) => product.images.find((image) => image.view === 'depan') ?? product.images[0];

export default function Products() {
  const { authApi } = useAuth();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('semua');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let ignore = false;
    authApi('/admin/products')
      .then((data) => {
        if (!ignore) setProducts(data.products);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [authApi]);

  const keyword = search.trim().toLowerCase();
  const shown = (products ?? [])
    .filter((product) => filter === 'semua' || (filter === 'tampil' ? product.is_active : !product.is_active))
    .filter((product) => !keyword || product.name.toLowerCase().includes(keyword));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Produk</h1>
          <p className="text-sm text-[#6B6B6B]">Produk yang tampil di toko bisa dilihat dan dibeli pelanggan.</p>
        </div>
        <Link to="/admin/produk/baru" className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_rgba(27,44,193,0.3)]">
          + Tambah produk
        </Link>
      </div>

      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!products && !error && (
        <div role="status" className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          <span className="sr-only">Memuat produk...</span>
          {[1, 2, 3, 4].map((n) => <div key={n} className="aspect-[3/4] rounded-3xl bg-white motion-safe:animate-pulse" />)}
        </div>
      )}

      {products && (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Saring produk" className="flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {FILTERS.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                  className="shrink-0 rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="w-full sm:ml-auto sm:w-64">
              <span className="sr-only">Cari nama produk</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama produk"
                className="w-full rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm"
              />
            </label>
          </div>

          {shown.length === 0
            ? <p className="py-10 text-center text-sm text-[#6B6B6B]">Tidak ada produk yang cocok.</p>
            : (
              <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {shown.map((product) => {
                  const image = frontImage(product);
                  const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
                  const colors = [...new Set(product.variants.map((variant) => variant.color))];
                  return (
                    <li key={product.id}>
                      <Link to={`/admin/produk/${product.id}`} className="group block h-full rounded-3xl bg-white p-3 transition-shadow hover:shadow-lg">
                        <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-[#F2F1EC]">
                          {image
                            ? <img src={image.url} alt="" loading="lazy" className="h-full w-full object-contain p-3 transition-transform group-hover:scale-105" />
                            : <span className="px-2 text-center text-xs text-[#6B6B6B]">Belum ada foto</span>}
                          <span className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${product.is_active ? 'bg-green-100 text-green-800' : 'bg-neutral-200 text-neutral-700'}`}>
                            {product.is_active ? 'Tampil' : 'Disembunyikan'}
                          </span>
                        </div>
                        <p className="mt-3 truncate text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-[#6B6B6B]">{product.category?.name ?? 'Tanpa kategori'}</p>
                        <p className="mt-1 font-semibold text-accent">{formatRupiah(product.price)}</p>
                        <p className="mt-1 text-xs text-[#6B6B6B]">
                          {colors.length} warna · stok {stock}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
        </>
      )}
    </div>
  );
}
