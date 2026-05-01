import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/listings', label: 'Listings' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/reports', label: 'Reports' },
];

export default function AdminNav() {
  return (
    <div className="card p-1 inline-flex gap-1 mb-6 overflow-x-auto no-scrollbar">
      {ITEMS.map(i => (
        <NavLink key={i.to} to={i.to} end={i.end} className={({isActive}) => `px-4 py-2 rounded-lg text-sm whitespace-nowrap ${isActive ? 'bg-brand-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}>{i.label}</NavLink>
      ))}
    </div>
  );
}
