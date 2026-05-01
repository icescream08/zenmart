import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function Search() {
  const [sp, setSp] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const q = sp.get('q') || '';
  const [input, setInput] = useState(q);

  useEffect(() => {
    setLoading(true);
    const p = new URLSearchParams();
    sp.forEach((v, k) => p.set(k, v));
    api(`/api/listings?${p}`).then(d => { setListings(d.listings); setLoading(false); });
  }, [sp]);

  return (
    <div className="container-app py-6">
      <form onSubmit={e => { e.preventDefault(); setSp({ q: input }); }} className="flex gap-2 mb-6">
        <input value={input} onChange={e => setInput(e.target.value)} className="input" placeholder="Search ZenMart..." />
        <button className="btn-primary px-6">Search</button>
      </form>
      <h2 className="text-lg font-bold mb-3">{q ? `Results for "${q}"` : 'Search'} <span className="text-gray-500 text-sm font-normal">({listings.length})</span></h2>
      {loading ? <div className="py-12 text-center text-gray-500">Searching...</div> : (
        listings.length === 0 ? <div className="card p-12 text-center text-gray-500">No listings found.</div> :
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {listings.map(l => <ProductCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}
