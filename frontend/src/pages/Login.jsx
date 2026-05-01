import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      await login(email, password);
      nav(loc.state?.from?.pathname || '/dashboard');
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="container-app py-12 max-w-md mx-auto">
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-1">Welcome back</h1>
        <p className="text-sm text-gray-500 mb-6">Login to your ZenMart account</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" autoComplete="email" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="input" autoComplete="current-password" />
          </div>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <button disabled={busy} className="btn-primary w-full">{busy ? 'Logging in...' : 'Log in'}</button>
        </form>
        <p className="text-sm text-center mt-5 text-gray-600">
          Don't have an account? <Link to="/register" className="text-brand-700 font-medium">Sign up</Link>
        </p>
        <div className="mt-6 pt-6 border-t border-gray-100 text-xs text-gray-500 space-y-0.5">
          <div className="font-medium text-gray-700">Test accounts:</div>
          <div>admin@arkmarket.com / Admin123!</div>
          <div>sarah@demo.com / Demo123!</div>
        </div>
      </div>
    </div>
  );
}
