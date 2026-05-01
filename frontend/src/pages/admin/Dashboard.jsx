import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import AdminNav from './AdminNav';

export default function AdminDashboard() {
  const [a, setA] = useState(null);
  useEffect(() => { api('/api/admin/analytics').then(setA); }, []);
  if (!a) return <div className="container-app py-12 text-center text-gray-500">Loading...</div>;

  const cards = [
    { label: 'Total users', value: a.totalUsers, color: 'bg-sky-50 text-sky-700' },
    { label: 'Total listings', value: a.totalListings, color: 'bg-brand-50 text-brand-700' },
    { label: 'Active listings', value: a.activeListings, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Sold listings', value: a.soldListings, color: 'bg-amber-50 text-amber-700' },
    { label: 'Total transactions', value: a.totalTransactions, color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Completed transactions', value: a.completedTransactions, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Reports', value: a.totalReports, color: 'bg-rose-50 text-rose-700' },
    { label: 'Pending reports', value: a.pendingReports, color: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="container-app py-6">
      <AdminNav />
      <h1 className="text-2xl font-bold">Admin dashboard</h1>
      <p className="text-sm text-gray-500 mb-6">Marketplace overview</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {cards.map(c => (
          <div key={c.label} className="card p-4">
            <div className={`inline-flex items-center justify-center min-w-10 h-10 px-2 rounded-lg ${c.color} text-lg font-bold`}>{c.value}</div>
            <div className="mt-2 text-sm text-gray-600">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="card p-5 mb-4 flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500">Total revenue (completed)</div>
          <div className="text-3xl font-extrabold">${Number(a.totalRevenue || 0).toLocaleString()}</div>
        </div>
        <span className="text-3xl">💰</span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Link to="/admin/users" className="card p-4 hover:shadow-md transition">👥 Manage users</Link>
        <Link to="/admin/listings" className="card p-4 hover:shadow-md transition">📦 Manage listings</Link>
        <Link to="/admin/categories" className="card p-4 hover:shadow-md transition">🏷️ Categories</Link>
        <Link to="/admin/reports" className="card p-4 hover:shadow-md transition">⚠️ Reports</Link>
      </div>
    </div>
  );
}
