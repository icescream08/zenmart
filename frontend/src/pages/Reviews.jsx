import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Reviews() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  useEffect(() => { api(`/api/users/${user.id}/reviews`).then(d => setReviews(d.reviews)); }, [user]);
  return (
    <div className="container-app py-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-1">My reviews</h1>
      <p className="text-sm text-gray-500 mb-6">⭐ {Number(user.rating_average).toFixed(1)} average · {reviews.length} reviews</p>
      {reviews.length === 0 ? <div className="card p-12 text-center text-gray-500">No reviews yet.</div> :
        <div className="space-y-3">
          {reviews.map(r => (
            <div key={r.id} className="card p-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold">{r.reviewer_name?.[0]}</div>
                <span className="font-medium">{r.reviewer_name}</span>
                <span className="text-amber-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                <span className="text-xs text-gray-500 ml-auto">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              {r.comment && <p className="mt-2 text-gray-700">{r.comment}</p>}
            </div>
          ))}
        </div>
      }
    </div>
  );
}
