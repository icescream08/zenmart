import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import AdminNav from './AdminNav';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const load = () => api('/api/admin/users').then(d => setUsers(d.users));
  useEffect(() => { load(); }, []);

  const toggleBan = async (u) => {
    await api(`/api/admin/users/${u.id}/ban`, { method: 'PATCH', body: { banned: !u.is_banned } });
    load();
  };
  const togglePremium = async (u) => {
    await api(`/api/admin/users/${u.id}/premium`, { method: 'PATCH', body: { premium: !u.is_premium } });
    load();
  };

  const filtered = users.filter(u =>
    !q || u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="container-app py-6">
      <AdminNav />
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or email..." className="input mb-4 max-w-sm" />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left bg-gray-50">
            <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Rating</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map(u => (
              <tr key={u.id} className={u.is_banned ? 'opacity-60' : ''}>
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3 text-gray-600">{u.email}</td>
                <td className="p-3"><span className={`badge ${u.role === 'admin' ? 'bg-brand-100 text-brand-700' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span></td>
                <td className="p-3">⭐ {Number(u.rating_average || 0).toFixed(1)}</td>
                <td className="p-3">
                  {u.is_banned && <span className="badge bg-red-100 text-red-700">Banned</span>}
                  {u.is_premium && <span className="badge bg-amber-100 text-amber-800 ml-1">Premium</span>}
                </td>
                <td className="p-3 space-x-2">
                  {u.role !== 'admin' && (
                    <>
                      <button onClick={() => toggleBan(u)} className={`text-xs ${u.is_banned ? 'text-emerald-600' : 'text-red-600'}`}>{u.is_banned ? 'Unban' : 'Ban'}</button>
                      <button onClick={() => togglePremium(u)} className="text-xs text-amber-600">{u.is_premium ? 'Remove premium' : 'Make premium'}</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
