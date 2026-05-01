import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const load = () => api('/api/notifications').then(d => setItems(d.notifications));
  useEffect(() => { load(); }, []);

  const markAll = async () => { await api('/api/notifications/read-all', { method: 'PATCH' }); load(); };
  const markOne = async (id) => { await api(`/api/notifications/${id}/read`, { method: 'PATCH' }); load(); };

  return (
    <div className="container-app py-6 max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button onClick={markAll} className="btn-ghost text-sm">Mark all read</button>
      </div>
      {items.length === 0 ? <div className="card p-12 text-center text-gray-500">No notifications.</div> :
        <div className="card divide-y divide-gray-100">
          {items.map(n => (
            <div key={n.id} className={`p-4 flex items-start gap-3 ${n.is_read ? '' : 'bg-brand-50/30'}`}>
              <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-sm">🔔</div>
              <div className="flex-1 min-w-0">
                <div className="font-medium">{n.title}</div>
                <div className="text-sm text-gray-700">{n.message}</div>
                <div className="text-xs text-gray-500 mt-0.5">{new Date(n.created_at).toLocaleString()}</div>
              </div>
              {n.link && <Link to={n.link} onClick={() => markOne(n.id)} className="text-sm text-brand-700">View →</Link>}
              {!n.is_read && !n.link && <button onClick={() => markOne(n.id)} className="text-xs text-gray-500">Mark read</button>}
            </div>
          ))}
        </div>
      }
    </div>
  );
}
