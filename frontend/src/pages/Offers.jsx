import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_COLOR = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
  countered: 'bg-sky-100 text-sky-800',
  cancelled: 'bg-gray-100 text-gray-700',
};

export default function Offers() {
  const { user } = useAuth();
  const [tab, setTab] = useState('seller');
  const [offers, setOffers] = useState([]);

  const load = () => api(`/api/offers?role=${tab}`).then(d => setOffers(d.offers));
  useEffect(() => { load(); }, [tab]);

  const action = async (id, kind, body = {}) => {
    await api(`/api/offers/${id}/${kind}`, { method: 'PATCH', body });
    load();
  };

  return (
    <div className="container-app py-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-4">Offers</h1>
      <div className="flex gap-1 border-b border-gray-200 mb-4">
        <button onClick={() => setTab('seller')} className={`px-4 py-2 text-sm font-medium border-b-2 ${tab === 'seller' ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500'}`}>Received</button>
        <button onClick={() => setTab('buyer')} className={`px-4 py-2 text-sm font-medium border-b-2 ${tab === 'buyer' ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500'}`}>Sent</button>
      </div>
      {offers.length === 0 ? <div className="card p-12 text-center text-gray-500">No offers yet.</div> :
        <div className="space-y-3">
          {offers.map(o => (
            <div key={o.id} className="card p-4 flex items-center gap-3">
              <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                {o.listing_image && <img src={o.listing_image} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${o.listing_id}`} className="font-medium line-clamp-1 hover:text-brand-700">{o.listing_title}</Link>
                <div className="text-xs text-gray-500">{tab === 'seller' ? `From ${o.buyer_name}` : `To ${o.seller_name}`} · Listed ${o.listing_price}</div>
                <div className="mt-1 text-sm">
                  <span className="font-bold">${o.amount}</span>
                  {o.counter_amount && <span className="text-gray-500"> · counter ${o.counter_amount}</span>}
                  <span className={`badge ml-2 ${STATUS_COLOR[o.status] || 'bg-gray-100 text-gray-700'}`}>{o.status}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                {tab === 'seller' && (o.status === 'pending' || o.status === 'countered') && (
                  <>
                    <button onClick={() => action(o.id, 'accept')} className="btn-primary text-xs px-3 py-1.5">Accept</button>
                    <button onClick={() => {
                      const v = prompt('Counter offer amount:', String(o.listing_price));
                      if (v) action(o.id, 'counter', { counter_amount: parseFloat(v) });
                    }} className="btn-secondary text-xs px-3 py-1.5">Counter</button>
                    <button onClick={() => action(o.id, 'reject')} className="btn-ghost text-xs text-red-600 px-3 py-1.5">Reject</button>
                  </>
                )}
                {tab === 'buyer' && o.status === 'pending' && (
                  <button onClick={() => action(o.id, 'cancel')} className="btn-ghost text-xs text-red-600 px-3 py-1.5">Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      }
    </div>
  );
}
