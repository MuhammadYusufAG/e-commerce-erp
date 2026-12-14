import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import ClothingRail from '../../components/rail/ClothingRail.jsx';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/categories')
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <h1 className="text-3xl font-semibold">Koleksi terbaru</h1>
      {error && <p role="alert" className="mt-4">{error}</p>}
      <ul className="mt-4 flex flex-wrap gap-2">
        {categories.map((category) => (
          <li key={category.id} className="rounded-full bg-white px-4 py-2 text-sm">
            {category.name}
          </li>
        ))}
      </ul>
      <ClothingRail />
    </>
  );
}
