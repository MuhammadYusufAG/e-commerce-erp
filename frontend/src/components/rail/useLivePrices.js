import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api/client.js';

// Pakaian di beranda punya harga contoh; di sini diganti harga asli dari database (termasuk diskon)
export default function useLivePrices(entries) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api('/products')
      .then((data) => setProducts(data.products))
      // gagal dimuat: beranda tetap tampil dengan harga contoh
      .catch(() => {});
  }, []);

  return useMemo(() => entries.map((entry) => {
    const product = products.find((item) => item.slug === entry.slug);
    if (!product) return entry;
    return { ...entry, price: product.final_price ?? product.price, normalPrice: product.price };
  }), [entries, products]);
}
