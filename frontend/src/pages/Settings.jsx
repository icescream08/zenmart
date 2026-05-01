import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, location: user.location || '', bio: user.bio || '' });
  const [pw, setPw] = useState({ current_password: '', new_password: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await api('/api/auth/me', { method: 'PUT', body: form });
      updateUser(data.user);
      setMsg('Profile saved.');
    } catch (e) { setMsg(e.message); }
    finally { setBusy(false); }
  };

  const changePw = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/auth/me/password', { method: 'PUT', body: pw });
      setPw({ current_password: '', new_password: '' });
      setMsg('Password updated.');
    } catch (e) { setMsg(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="container-app py-6 max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Account settings</h1>
      {msg && <div className="card p-3 text-sm text-brand-700 bg-brand-50">{msg}</div>}
      <form onSubmit={saveProfile} className="card p-5 space-y-3">
        <h3 className="font-bold">Profile</h3>
        <div><label className="label">Name</label><input value={form.name} onChange={e => update('name', e.target.value)} className="input" /></div>
        <div><label className="label">Location</label><input value={form.location} onChange={e => update('location', e.target.value)} className="input" /></div>
        <div><label className="label">Bio</label><textarea rows={3} value={form.bio} onChange={e => update('bio', e.target.value)} className="input" /></div>
        <button disabled={busy} className="btn-primary">Save profile</button>
      </form>
      <form onSubmit={changePw} className="card p-5 space-y-3">
        <h3 className="font-bold">Change password</h3>
        <div><label className="label">Current password</label><input type="password" required value={pw.current_password} onChange={e => setPw(p => ({ ...p, current_password: e.target.value }))} className="input" /></div>
        <div><label className="label">New password</label><input type="password" required minLength="6" value={pw.new_password} onChange={e => setPw(p => ({ ...p, new_password: e.target.value }))} className="input" /></div>
        <button disabled={busy} className="btn-primary">Update password</button>
      </form>
      <div className="card p-5">
        <h3 className="font-bold">Account</h3>
        <div className="text-sm text-gray-500 mt-1">Email: {user.email}</div>
        <div className="text-sm text-gray-500">Role: {user.role}</div>
        {user.is_premium && <span className="badge bg-amber-100 text-amber-800 mt-2">⭐ Premium seller</span>}
      </div>
    </div>
  );
}
