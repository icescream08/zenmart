import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import AdminNav from './AdminNav';

export default function AdminReports() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('pending');

  const load = () => api(`/api/admin/reports${filter ? `?status=${filter}` : ''}`).then(d => setItems(d.reports));
  useEffect(() => { load(); }, [filter]);

  const setStatus = async (id, status) => {
    await api(`/api/admin/reports/${id}/resolve`, { method: 'PATCH', body: { status } });
    load();
  };

  return (
    <div className="container-app py-6 max-w-3xl">
      <AdminNav />
      <h1 className="text-2xl font-bold mb-4">Reports</h1>
      <div className="flex gap-2 mb-4">
        {['pending', 'reviewed', 'resolved', ''].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`btn-ghost text-sm ${filter === s ? 'bg-gray-100' : ''}`}>{s || 'All'}</button>
        ))}
      </div>
      <div className="space-y-3">
        {items.length === 0 && <div className="card p-12 text-center text-gray-500">No reports.</div>}
        {items.map(r => (
          <div key={r.id} className="card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium">{r.reason}</div>
                {r.details && <p className="text-sm text-gray-600 mt-1">{r.details}</p>}
                <div className="text-xs text-gray-500 mt-2">
                  Reported by <b>{r.reporter_name}</b>
                  {r.listing_title && <> · Listing: <Link to={`/product/${r.listing_id}`} className="text-brand-700">{r.listing_title}</Link></>}
                  {r.reported_user_name && <> · User: {r.reported_user_name}</>}
                  · {new Date(r.created_at).toLocaleString()}
                </div>
              </div>
              <span className="badge bg-gray-100 text-gray-700">{r.status}</span>
            </div>
            <div className="mt-3 flex gap-2">
              {r.status !== 'reviewed' && <button onClick={() => setStatus(r.id, 'reviewed')} className="btn-ghost text-sm">Mark reviewed</button>}
              {r.status !== 'resolved' && <button onClick={() => setStatus(r.id, 'resolved')} className="btn-primary text-sm">Resolve</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
