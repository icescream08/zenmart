import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const [listings, setListings] = useState([]);
  const [category, setCategory] = useState(null);

  useEffect(() => {
    api('/api/categories').then(d => setCategory(d.categories.find(c => c.slug === slug)));
    api(`/api/listings?category=${slug}`).then(d => setListings(d.listings));
  }, [slug]);

  return (
    <div className="container-app py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          {category?.icon} {category?.name || 'Category'}
        </h1>
        <p className="text-gray-500 text-sm">{listings.length} listings</p>
      </div>
      {listings.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">No listings in this category yet.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {listings.map(l => <ProductCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}
