import { Link, NavLink, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

function NavIcon({ d }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [q, setQ] = useState('');
  const [unread, setUnread] = useState({ chats: 0, notifs: 0 });
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) { setUnread({ chats: 0, notifs: 0 }); return; }
    let cancelled = false;
    const run = async () => {
      try {
        const [c, n] = await Promise.all([
          api('/api/chats/unread/count').catch(() => ({ unread: 0 })),
          api('/api/notifications').catch(() => ({ unread: 0 })),
        ]);
        if (!cancelled) setUnread({ chats: c.unread || 0, notifs: n.unread || 0 });
      } catch {}
    };
    run();
    const t = setInterval(run, 30000);
    return () => { cancelled = true; clearInterval(t); };
  }, [user, loc.pathname]);

  const onSearch = (e) => {
    e.preventDefault();
    nav(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-full flex flex-col">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="container-app h-16 flex items-center gap-4">
          <Link to="/" className="font-extrabold text-xl text-brand-700 flex items-center gap-1.5">
            <span className="inline-block w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center text-sm">Z</span>
            ZenMart
          </Link>
          <form onSubmit={onSearch} className="flex-1 max-w-xl hidden sm:block">
            <div className="relative">
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="Search for anything..."
                className="input pl-10"
              />
              <span className="absolute left-3 top-2.5 text-gray-400">
                <NavIcon d="M21 21l-4.35-4.35M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16z" />
              </span>
            </div>
          </form>
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/marketplace" className={({isActive}) => `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'text-brand-700 bg-brand-50' : 'text-gray-700 hover:bg-gray-100'}`}>Browse</NavLink>
            {user && (
              <>
                <NavLink to="/sell" className="btn-primary px-4 py-2 text-sm">+ Sell</NavLink>
                <NavLink to="/chats" className="relative px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100">
                  Messages
                  {unread.chats > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-[10px] bg-red-500 text-white rounded-full flex items-center justify-center">{unread.chats}</span>}
                </NavLink>
                <NavLink to="/notifications" className="relative px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100">
                  Alerts
                  {unread.notifs > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-[10px] bg-red-500 text-white rounded-full flex items-center justify-center">{unread.notifs}</span>}
                </NavLink>
              </>
            )}
            {user ? (
              <div className="relative">
                <button onClick={() => setMenuOpen(v => !v)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100">
                  <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                </button>
                {menuOpen && (
                  <div onMouseLeave={() => setMenuOpen(false)} className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <div className="text-sm font-semibold">{user.name}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </div>
                    <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">Dashboard</Link>
                    <Link to="/my-listings" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">My listings</Link>
                    <Link to="/saved" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">Saved</Link>
                    <Link to="/offers" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">Offers</Link>
                    <Link to="/transactions" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">Transactions</Link>
                    <Link to="/settings" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">Settings</Link>
                    {user.role === 'admin' && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50 text-brand-700 font-medium">Admin Panel</Link>}
                    <button onClick={() => { logout(); nav('/'); }} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-red-600">Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm">Login</Link>
                <Link to="/register" className="btn-primary text-sm">Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 pb-24 md:pb-8">
        <Outlet />
      </main>

      {/* Bottom nav (mobile) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 z-40">
        <div className="grid grid-cols-5 max-w-xl mx-auto">
          {[
            { to: '/', label: 'Home', d: 'M3 9.75L12 3l9 6.75V21a.75.75 0 0 1-.75.75h-4.5a.75.75 0 0 1-.75-.75v-6h-6v6a.75.75 0 0 1-.75.75H3.75A.75.75 0 0 1 3 21V9.75z' },
            { to: '/search', label: 'Search', d: 'M21 21l-4.35-4.35M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16z' },
            { to: '/sell', label: 'Sell', d: 'M12 5v14m-7-7h14', primary: true },
            { to: '/chats', label: 'Chats', d: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z', badge: unread.chats },
            { to: user ? '/dashboard' : '/login', label: 'Profile', d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
          ].map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({isActive}) => `flex flex-col items-center justify-center py-2 ${isActive ? 'text-brand-700' : 'text-gray-600'} relative`}
              end={item.to === '/'}
            >
              {item.primary ? (
                <span className="w-11 h-11 rounded-full bg-brand-600 text-white flex items-center justify-center -mt-4 shadow-lg">
                  <NavIcon d={item.d} />
                </span>
              ) : (
                <NavIcon d={item.d} />
              )}
              <span className="text-[10px] mt-0.5">{item.label}</span>
              {item.badge > 0 && <span className="absolute top-1 right-1/4 w-4 h-4 text-[10px] bg-red-500 text-white rounded-full flex items-center justify-center">{item.badge}</span>}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
