import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

const TABS = [
  { key: 'active', label: 'Active' },
  { key: 'reserved', label: 'Reserved' },
  { key: 'sold', label: 'Sold' },
];

export default function MyListings() {
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') || 'active';
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api(`/api/listings?seller_id=${user.id}&status=${tab}&limit=100`).then(d => { setListings(d.listings); setLoading(false); });
  };
  useEffect(() => { load(); }, [user, tab]);

  const setStatus = async (id, status) => {
    await api(`/api/listings/${id}/status`, { method: 'PATCH', body: { status } });
    load();
  };
  const remove = async (id) => {
    if (!confirm('Delete this listing?')) return;
    await api(`/api/listings/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="container-app py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">My listings</h1>
        <Link to="/sell" className="btn-primary">+ New listing</Link>
      </div>
      <div className="flex gap-1 border-b border-gray-200 mb-4">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setSp({ tab: t.key })} className={`px-4 py-2 text-sm font-medium border-b-2 ${tab === t.key ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500'}`}>{t.label}</button>
        ))}
      </div>

      {loading ? <div className="text-center py-12 text-gray-500">Loading...</div> :
       listings.length === 0 ? <div className="card p-12 text-center text-gray-500">No {tab} listings.</div> :
       <div className="grid gap-3">
        {listings.map(l => (
          <div key={l.id} className="card p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
              {l.images?.[0] && <img src={l.images[0]} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <Link to={`/product/${l.id}`} className="font-medium line-clamp-1 hover:text-brand-700">{l.title}</Link>
              <div className="text-sm text-gray-500">${l.price} · 👁 {l.views_count} views</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to={`/listings/${l.id}/edit`} className="btn-ghost text-sm">Edit</Link>
              {l.status === 'active' && <button onClick={() => setStatus(l.id, 'reserved')} className="btn-ghost text-sm">Reserve</button>}
              {l.status !== 'sold' && <button onClick={() => setStatus(l.id, 'sold')} className="btn-ghost text-sm">Mark sold</button>}
              {l.status !== 'active' && <button onClick={() => setStatus(l.id, 'active')} className="btn-ghost text-sm">Reactivate</button>}
              <button onClick={() => remove(l.id)} className="btn-ghost text-sm text-red-600">Delete</button>
            </div>
          </div>
        ))}
       </div>
      }
    </div>
  );
}
