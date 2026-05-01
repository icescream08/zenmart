import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function Marketplace() {
  const [sp, setSp] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category_id: sp.get('category_id') || '',
    condition: sp.get('condition') || '',
    min_price: sp.get('min_price') || '',
    max_price: sp.get('max_price') || '',
    sort: sp.get('sort') || 'newest',
  });

  useEffect(() => { api('/api/categories').then(d => setCategories(d.categories)); }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    if (sp.get('featured')) params.set('featured', sp.get('featured'));
    api(`/api/listings?${params}`).then(d => { setListings(d.listings); setLoading(false); });
  }, [filters, sp]);

  const updateFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  return (
    <div className="container-app py-6">
      <h1 className="text-2xl font-bold mb-1">Marketplace</h1>
      <p className="text-gray-500 text-sm mb-6">Browse all listings</p>

      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <aside className="card p-4 h-fit lg:sticky lg:top-20 space-y-4">
          <div>
            <label className="label">Category</label>
            <select value={filters.category_id} onChange={e => updateFilter('category_id', e.target.value)} className="input">
              <option value="">All categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Condition</label>
            <select value={filters.condition} onChange={e => updateFilter('condition', e.target.value)} className="input">
              <option value="">Any</option>
              <option value="new">New</option>
              <option value="like_new">Like new</option>
              <option value="used">Used</option>
            </select>
          </div>
          <div>
            <label className="label">Price range</label>
            <div className="flex gap-2">
              <input type="number" placeholder="Min" value={filters.min_price} onChange={e => updateFilter('min_price', e.target.value)} className="input" />
              <input type="number" placeholder="Max" value={filters.max_price} onChange={e => updateFilter('max_price', e.target.value)} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Sort</label>
            <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)} className="input">
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="popular">Most viewed</option>
            </select>
          </div>
          <button className="btn-secondary w-full" onClick={() => setFilters({ category_id: '', condition: '', min_price: '', max_price: '', sort: 'newest' })}>Clear filters</button>
        </aside>
        <div>
          {loading ? (
            <div className="text-center py-12 text-gray-500">Loading...</div>
          ) : listings.length === 0 ? (
            <div className="card p-12 text-center text-gray-500">No listings match your filters.</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {listings.map(l => <ProductCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
