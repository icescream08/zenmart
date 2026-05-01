import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const PAYMENTS = [
  { value: 'cash_on_delivery', label: 'Cash on Delivery' },
  { value: 'meet_up_payment', label: 'Meet-up Payment' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'manual_payment', label: 'Manual Payment' },
];
const DELIVERIES = [
  { value: 'meet_up', label: 'Meet-up' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'pick_up', label: 'Pick-up' },
];

export default function TransactionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [tx, setTx] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const load = () => api(`/api/transactions/${id}`).then(d => { setTx(d.transaction); setReviews(d.reviews); });
  useEffect(() => { load(); }, [id]);
  if (!tx) return <div className="container-app py-12 text-center text-gray-500">Loading...</div>;

  const role = tx.buyer_id === user.id ? 'buyer' : 'seller';
  const myReview = reviews.find(r => r.reviewer_id === user.id);

  const updateStatus = async (status, body = {}) => {
    setBusy(true);
    try {
      await api(`/api/transactions/${id}/status`, { method: 'PATCH', body: { status, ...body } });
      load();
    } finally { setBusy(false); }
  };

  const setMethod = async (key, value) => updateStatus(undefined, { [key]: value });

  const submitReview = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/reviews', { method: 'POST', body: { transaction_id: tx.id, rating, comment } });
      setComment('');
      load();
    } catch (err) { alert(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="container-app py-6 max-w-2xl">
      <Link to="/transactions" className="text-sm text-gray-500">← Back to transactions</Link>
      <div className="card p-5 mt-3">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden">
            {tx.listing_image && <img src={tx.listing_image} alt="" className="w-full h-full object-cover" />}
          </div>
          <div className="flex-1">
            <div className="font-bold">{tx.listing_title}</div>
            <div className="text-sm text-gray-500">${tx.amount} · {role === 'buyer' ? `Seller: ${tx.seller_name}` : `Buyer: ${tx.buyer_name}`}</div>
          </div>
          <span className="badge bg-brand-50 text-brand-700">{tx.status}</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Payment method</label>
            <select disabled={tx.status === 'completed'} value={tx.payment_method || ''} onChange={e => setMethod('payment_method', e.target.value)} className="input">
              <option value="">Choose</option>
              {PAYMENTS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Delivery method</label>
            <select disabled={tx.status === 'completed'} value={tx.delivery_method || ''} onChange={e => setMethod('delivery_method', e.target.value)} className="input">
              <option value="">Choose</option>
              {DELIVERIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {tx.status === 'pending' && role === 'seller' && <button disabled={busy} onClick={() => updateStatus('accepted')} className="btn-primary">Accept</button>}
          {(tx.status === 'pending' || tx.status === 'accepted') && <button disabled={busy} onClick={() => updateStatus('reserved')} className="btn-secondary">Mark reserved</button>}
          {tx.status !== 'completed' && tx.status !== 'cancelled' && <button disabled={busy} onClick={() => updateStatus('completed')} className="btn-primary">Mark completed</button>}
          {tx.status !== 'completed' && tx.status !== 'cancelled' && <button disabled={busy} onClick={() => updateStatus('cancelled')} className="btn-ghost text-red-600">Cancel</button>}
        </div>
      </div>

      {tx.status === 'completed' && (
        <div className="card p-5 mt-4">
          <h3 className="font-bold mb-3">Reviews</h3>
          {reviews.length === 0 && <div className="text-sm text-gray-500 mb-3">No reviews yet.</div>}
          {reviews.map(r => (
            <div key={r.id} className="border-t border-gray-100 pt-3 mt-3 first:border-0 first:pt-0 first:mt-0">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">{r.reviewer_id === user.id ? 'You' : (r.reviewer_id === tx.buyer_id ? tx.buyer_name : tx.seller_name)}</span>
                <span className="text-amber-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
              </div>
              {r.comment && <p className="text-sm text-gray-700 mt-1">{r.comment}</p>}
            </div>
          ))}
          {!myReview && (
            <form onSubmit={submitReview} className="mt-4 border-t border-gray-100 pt-4 space-y-2">
              <div className="font-medium text-sm">Leave a review</div>
              <div className="flex gap-1 text-2xl">
                {[1,2,3,4,5].map(n => <button key={n} type="button" onClick={() => setRating(n)} className={n <= rating ? 'text-amber-500' : 'text-gray-300'}>★</button>)}
              </div>
              <textarea value={comment} onChange={e => setComment(e.target.value)} className="input" rows={3} placeholder="Optional comment" />
              <button disabled={busy} className="btn-primary">Submit review</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
