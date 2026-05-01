import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, apiUploadFiles } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CreateListing() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', price: '', category_id: '', condition: 'used', location: user?.location || '',
  });
  const [images, setImages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { api('/api/categories').then(d => setCategories(d.categories)); }, []);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    try {
      const data = await apiUploadFiles(files);
      setImages(prev => [...prev, ...data.files.map(f => f.url)]);
    } catch (err) {
      setErr(err.message);
    } finally { setBusy(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const data = await api('/api/listings', { method: 'POST', body: { ...form, price: parseFloat(form.price), category_id: form.category_id ? parseInt(form.category_id) : null, images } });
      nav(`/product/${data.listing.id}`);
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="container-app py-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Create a listing</h1>
      <form onSubmit={submit} className="card p-6 space-y-4">
        <div>
          <label className="label">Photos <span className="text-gray-400">(up to 8)</span></label>
          <div className="grid grid-cols-4 gap-2">
            {images.map((url, i) => (
              <div key={i} className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setImages(images.filter((_, x) => x !== i))} className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white rounded-full text-xs">✕</button>
              </div>
            ))}
            {images.length < 8 && (
              <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 cursor-pointer hover:bg-gray-50">
                <input type="file" multiple accept="image/*" onChange={onFiles} className="hidden" />
                <span className="text-2xl">+</span>
              </label>
            )}
          </div>
        </div>
        <div>
          <label className="label">Title</label>
          <input required value={form.title} onChange={e => update('title', e.target.value)} className="input" placeholder="What are you selling?" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Price ($)</label>
            <input required type="number" min="0" step="0.01" value={form.price} onChange={e => update('price', e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Condition</label>
            <select value={form.condition} onChange={e => update('condition', e.target.value)} className="input">
              <option value="new">New</option>
              <option value="like_new">Like new</option>
              <option value="used">Used</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label">Category</label>
          <select value={form.category_id} onChange={e => update('category_id', e.target.value)} className="input">
            <option value="">Choose category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Location</label>
          <input value={form.location} onChange={e => update('location', e.target.value)} className="input" placeholder="City / area" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea required rows={6} value={form.description} onChange={e => update('description', e.target.value)} className="input" placeholder="Describe your item..." />
        </div>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <button disabled={busy} className="btn-primary w-full">{busy ? 'Posting...' : 'Post listing'}</button>
      </form>
    </div>
  );
}
