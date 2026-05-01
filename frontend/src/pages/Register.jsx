import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', location: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      await register(form);
      nav('/dashboard');
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="container-app py-12 max-w-md mx-auto">
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-1">Create your account</h1>
        <p className="text-sm text-gray-500 mb-6">Join ZenMart and start buying & selling</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input required value={form.name} onChange={e => update('name', e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" required value={form.email} onChange={e => update('email', e.target.value)} className="input" autoComplete="email" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" required minLength="6" value={form.password} onChange={e => update('password', e.target.value)} className="input" autoComplete="new-password" />
          </div>
          <div>
            <label className="label">Location <span className="text-gray-400">(optional)</span></label>
            <input value={form.location} onChange={e => update('location', e.target.value)} className="input" placeholder="Singapore" />
          </div>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <button disabled={busy} className="btn-primary w-full">{busy ? 'Creating...' : 'Sign up'}</button>
        </form>
        <p className="text-sm text-center mt-5 text-gray-600">
          Already have an account? <Link to="/login" className="text-brand-700 font-medium">Log in</Link>
        </p>
      </div>
    </div>
  );
}
