import { Link } from 'react-router';
import { formatRupiah } from '../utils/format.js';

export default function ProductCard({ product }) {
  const image = product.images.find((item) => item.view === 'depan') ?? product.images[0];
  const stock = product.variants.reduce((total, variant) => total + variant.stock, 0);

  return (
    <Link to={`/produk/${product.slug}`} className="block rounded-3xl bg-white p-3 transition-shadow hover:shadow-lg">
      <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-accent-soft">
        {image
          ? <img src={image.url} alt={product.name} className="h-full w-full object-cover" />
          : <span className="text-sm text-neutral-500">Belum ada foto</span>}
      </div>
      <h2 className="mt-3 text-sm font-medium">{product.name}</h2>
      <p className="font-semibold text-accent">{formatRupiah(product.price)}</p>
      {stock === 0 && <p className="text-xs text-neutral-500">Stok habis</p>}
    </Link>
  );
}
