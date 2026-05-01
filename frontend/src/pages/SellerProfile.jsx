import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function SellerProfile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [tab, setTab] = useState('listings');

  useEffect(() => {
    api(`/api/users/${id}`).then(d => { setUser(d.user); setStats(d.stats); });
    api(`/api/listings?seller_id=${id}&limit=50`).then(d => setListings(d.listings));
    api(`/api/users/${id}/reviews`).then(d => setReviews(d.reviews));
  }, [id]);

  if (!user) return <div className="container-app py-12 text-center text-gray-500">Loading...</div>;

  return (
    <div className="container-app py-6">
      <div className="card p-6 flex flex-col sm:flex-row gap-5 items-start">
        <div className="w-20 h-20 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-2xl">
          {user.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <div className="text-sm text-gray-500 mt-0.5">
            {user.location && <>📍 {user.location} · </>}
            Joined {new Date(user.created_at).toLocaleDateString()}
          </div>
          {user.bio && <p className="mt-3 text-gray-700">{user.bio}</p>}
          <div className="flex gap-4 mt-4 text-sm">
            <div><b>{stats?.listings_count ?? 0}</b> listings</div>
            <div><b>{stats?.sold_count ?? 0}</b> sold</div>
            <div><b>{Number(user.rating_average || 0).toFixed(1)}</b> ⭐ ({stats?.reviews_count ?? 0} reviews)</div>
          </div>
        </div>
      </div>

      <div className="mt-6 border-b border-gray-200 flex gap-6">
        <button onClick={() => setTab('listings')} className={`pb-3 text-sm font-medium border-b-2 ${tab === 'listings' ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500'}`}>Listings ({stats?.listings_count ?? 0})</button>
        <button onClick={() => setTab('reviews')} className={`pb-3 text-sm font-medium border-b-2 ${tab === 'reviews' ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500'}`}>Reviews ({reviews.length})</button>
      </div>

      <div className="mt-5">
        {tab === 'listings' ? (
          listings.length === 0 ? <div className="card p-12 text-center text-gray-500">No active listings.</div> :
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">{listings.map(l => <ProductCard key={l.id} listing={l} />)}</div>
        ) : (
          <div className="space-y-3">
            {reviews.length === 0 ? <div className="card p-12 text-center text-gray-500">No reviews yet.</div> :
              reviews.map(r => (
                <div key={r.id} className="card p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold">{r.reviewer_name?.[0]}</div>
                    <span className="font-medium">{r.reviewer_name}</span>
                    <span className="text-amber-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    <span className="text-xs text-gray-500 ml-auto">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.comment && <p className="mt-2 text-gray-700">{r.comment}</p>}
                </div>
              ))
            }
          </div>
        )}
      </div>
    </div>
  );
}
