import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ active: 0, sold: 0, reserved: 0, transactions: 0, offers: 0, unread: 0 });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    Promise.all([
      api(`/api/listings?seller_id=${user.id}&status=active`).then(d => d.listings.length),
      api(`/api/listings?seller_id=${user.id}&status=sold`).then(d => d.listings.length),
      api(`/api/listings?seller_id=${user.id}&status=reserved`).then(d => d.listings.length),
      api('/api/transactions').then(d => d.transactions.length),
      api('/api/offers?role=seller').then(d => d.offers.filter(o => o.status === 'pending').length),
      api('/api/notifications').then(d => d.unread),
      api(`/api/listings?seller_id=${user.id}&limit=4`).then(d => d.listings),
    ]).then(([active, sold, reserved, transactions, offers, unread, recent]) => {
      setStats({ active, sold, reserved, transactions, offers, unread });
      setRecent(recent);
    });
  }, [user]);

  const cards = [
    { label: 'Active listings', value: stats.active, link: '/my-listings', color: 'bg-brand-50 text-brand-700' },
    { label: 'Sold', value: stats.sold, link: '/my-listings?tab=sold', color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Reserved', value: stats.reserved, link: '/my-listings?tab=reserved', color: 'bg-amber-50 text-amber-700' },
    { label: 'Pending offers', value: stats.offers, link: '/offers', color: 'bg-rose-50 text-rose-700' },
    { label: 'Transactions', value: stats.transactions, link: '/transactions', color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Unread alerts', value: stats.unread, link: '/notifications', color: 'bg-sky-50 text-sky-700' },
  ];

  return (
    <div className="container-app py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Hi, {user.name} 👋</h1>
          <p className="text-sm text-gray-500">Here's an overview of your marketplace activity.</p>
        </div>
        <Link to="/sell" className="btn-primary hidden sm:inline-flex">+ New listing</Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {cards.map(c => (
          <Link to={c.link} key={c.label} className={`card p-4 hover:shadow-md transition`}>
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${c.color} text-lg font-bold`}>{c.value}</div>
            <div className="mt-2 text-sm text-gray-600">{c.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">Your recent listings</h3>
            <Link to="/my-listings" className="text-sm text-brand-700">See all</Link>
          </div>
          {recent.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500">No listings yet. <Link to="/sell" className="text-brand-700">Create your first.</Link></div>
          ) : (
            <div className="space-y-3">
              {recent.map(l => (
                <Link key={l.id} to={`/product/${l.id}`} className="flex items-center gap-3 hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    {l.images?.[0] && <img src={l.images[0]} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium line-clamp-1">{l.title}</div>
                    <div className="text-xs text-gray-500">${l.price} · {l.status} · 👁 {l.views_count}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="card p-5">
          <h3 className="font-bold mb-3">Quick actions</h3>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/sell" className="btn-secondary">+ Sell something</Link>
            <Link to="/saved" className="btn-secondary">Saved items</Link>
            <Link to="/chats" className="btn-secondary">Messages</Link>
            <Link to="/offers" className="btn-secondary">Offers</Link>
            <Link to="/transactions" className="btn-secondary">Transactions</Link>
            <Link to="/settings" className="btn-secondary">Settings</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
