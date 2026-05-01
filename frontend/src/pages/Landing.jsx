import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function Landing() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [q, setQ] = useState('');
  const nav = useNavigate();

  useEffect(() => {
    api('/api/categories').then(d => setCategories(d.categories));
    api('/api/listings?featured=1&limit=8').then(d => setFeatured(d.listings));
    api('/api/listings?sort=newest&limit=12').then(d => setLatest(d.listings));
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    nav(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-50 via-white to-emerald-50 border-b border-gray-100">
        <div className="container-app py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="badge bg-brand-100 text-brand-700 mb-4">🛍️ Buy & sell with peace of mind</span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
              The marketplace where everything finds a new home.
            </h1>
            <p className="mt-4 text-lg text-gray-600">Discover great deals, connect with trusted sellers, and turn your unused stuff into cash.</p>
            <form onSubmit={onSearch} className="mt-6 flex gap-2 max-w-lg">
              <input value={q} onChange={e => setQ(e.target.value)} className="input" placeholder="What are you looking for?" />
              <button className="btn-primary px-6">Search</button>
            </form>
            <div className="mt-4 flex gap-3 text-sm">
              <Link to="/marketplace" className="btn-secondary">Browse all</Link>
              <Link to="/sell" className="btn-ghost">Start selling →</Link>
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-3">
            {(featured.length ? featured : latest).slice(0, 4).map(l => (
              <Link key={l.id} to={`/product/${l.id}`} className="aspect-square rounded-2xl overflow-hidden shadow-card">
                <img src={l.images?.[0] || `https://picsum.photos/seed/zm-${l.id}/400`} alt={l.title} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-app py-10">
        <h2 className="text-xl font-bold mb-4">Browse categories</h2>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-3">
          {categories.map(c => (
            <Link to={`/category/${c.slug}`} key={c.id} className="card p-4 text-center hover:shadow-md transition">
              <div className="text-2xl">{c.icon}</div>
              <div className="text-xs font-medium mt-1.5 line-clamp-1">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-app py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">⭐ Featured</h2>
            <Link to="/marketplace?featured=1" className="text-sm text-brand-700 font-medium">See all</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.map(l => <ProductCard key={l.id} listing={l} />)}
          </div>
        </section>
      )}

      <section className="container-app py-6 pb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">🔥 Latest listings</h2>
          <Link to="/marketplace" className="text-sm text-brand-700 font-medium">See all</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {latest.map(l => <ProductCard key={l.id} listing={l} />)}
        </div>
      </section>
    </div>
  );
}
