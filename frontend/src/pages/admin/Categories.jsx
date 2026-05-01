import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import AdminNav from './AdminNav';

export default function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');

  const load = () => api('/api/categories').then(d => setCats(d.categories));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    await api('/api/categories', { method: 'POST', body: { name, icon } });
    setName(''); setIcon(''); load();
  };
  const update = async (c) => {
    const newName = prompt('New name', c.name);
    if (!newName) return;
    const newIcon = prompt('Icon (emoji, optional)', c.icon || '');
    await api(`/api/categories/${c.id}`, { method: 'PUT', body: { name: newName, icon: newIcon } });
    load();
  };
  const remove = async (id) => {
    if (!confirm('Delete category?')) return;
    await api(`/api/categories/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="container-app py-6 max-w-2xl">
      <AdminNav />
      <h1 className="text-2xl font-bold mb-4">Categories</h1>
      <form onSubmit={create} className="card p-4 mb-4 flex gap-2">
        <input required value={name} onChange={e => setName(e.target.value)} placeholder="Category name" className="input" />
        <input value={icon} onChange={e => setIcon(e.target.value)} placeholder="Icon (📱)" className="input max-w-[120px]" />
        <button className="btn-primary">Add</button>
      </form>
      <div className="card divide-y divide-gray-100">
        {cats.map(c => (
          <div key={c.id} className="p-4 flex items-center gap-3">
            <span className="text-xl">{c.icon || '📦'}</span>
            <div className="flex-1">
              <div className="font-medium">{c.name}</div>
              <div className="text-xs text-gray-500">{c.slug} · {c.listings_count} listings</div>
            </div>
            <button onClick={() => update(c)} className="text-xs text-brand-700">Edit</button>
            <button onClick={() => remove(c.id)} className="text-xs text-red-600">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
