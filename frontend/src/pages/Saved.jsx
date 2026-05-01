import { useEffect, useState } from 'react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function Saved() {
  const [listings, setListings] = useState([]);
  useEffect(() => { api('/api/listings/me/saved').then(d => setListings(d.listings)); }, []);
  return (
    <div className="container-app py-6">
      <h1 className="text-2xl font-bold mb-6">Saved listings</h1>
      {listings.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">You haven't saved any listings yet.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {listings.map(l => <ProductCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}
