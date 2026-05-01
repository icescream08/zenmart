import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import AdminNav from './AdminNav';

export default function AdminListings() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const load = () => api('/api/admin/listings').then(d => setItems(d.listings));
  useEffect(() => { load(); }, []);
  const remove = async (id) => {
    if (!confirm('Delete this listing?')) return;
    await api(`/api/admin/listings/${id}`, { method: 'DELETE' });
    load();
  };
  const filtered = items.filter(i => !q || i.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="container-app py-6">
      <AdminNav />
      <h1 className="text-2xl font-bold mb-4">Listings</h1>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search title..." className="input mb-4 max-w-sm" />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left"><tr><th className="p-3"></th><th className="p-3">Title</th><th className="p-3">Seller</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3">Views</th><th className="p-3"></th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map(l => (
              <tr key={l.id}>
                <td className="p-3"><div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden">{l.image && <img src={l.image} alt="" className="w-full h-full object-cover" />}</div></td>
                <td className="p-3"><Link to={`/product/${l.id}`} className="font-medium hover:text-brand-700">{l.title}</Link></td>
                <td className="p-3 text-gray-600">{l.seller_name}</td>
                <td className="p-3">${l.price}</td>
                <td className="p-3"><span className="badge bg-gray-100 text-gray-700">{l.status}</span></td>
                <td className="p-3 text-gray-500">{l.views_count}</td>
                <td className="p-3"><button onClick={() => remove(l.id)} className="text-xs text-red-600">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
