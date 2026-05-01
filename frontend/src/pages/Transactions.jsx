import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_COLOR = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-sky-100 text-sky-800',
  reserved: 'bg-amber-100 text-amber-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-gray-100 text-gray-700',
};

export default function Transactions() {
  const { user } = useAuth();
  const [txs, setTxs] = useState([]);
  useEffect(() => { api('/api/transactions').then(d => setTxs(d.transactions)); }, []);
  return (
    <div className="container-app py-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Transactions</h1>
      {txs.length === 0 ? <div className="card p-12 text-center text-gray-500">No transactions yet.</div> :
        <div className="space-y-3">
          {txs.map(t => {
            const role = t.buyer_id === user.id ? 'buying' : 'selling';
            return (
              <Link to={`/transactions/${t.id}`} key={t.id} className="card p-4 flex items-center gap-3 hover:shadow-md transition">
                <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                  {t.listing_image && <img src={t.listing_image} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium line-clamp-1">{t.listing_title}</div>
                  <div className="text-xs text-gray-500">{role === 'buying' ? `Buying from ${t.seller_name}` : `Selling to ${t.buyer_name}`} · ${t.amount}</div>
                </div>
                <span className={`badge ${STATUS_COLOR[t.status]}`}>{t.status}</span>
              </Link>
            );
          })}
        </div>
      }
    </div>
  );
}
