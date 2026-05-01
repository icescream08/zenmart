import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const conditionLabels = { new: 'Brand New', like_new: 'Like New', used: 'Used' };

export default function Product() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [listing, setListing] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [showOffer, setShowOffer] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api(`/api/listings/${id}`).then(d => setListing(d.listing));
  useEffect(() => { load(); }, [id]);

  if (!listing) return <div className="container-app py-12 text-center text-gray-500">Loading...</div>;

  const isOwner = user && user.id === listing.seller_id;
  const isSold = listing.status === 'sold' || listing.status === 'deleted';

  const toggleSave = async () => {
    if (!user) return nav('/login');
    if (listing.saved) {
      await api(`/api/listings/${id}/save`, { method: 'DELETE' });
    } else {
      await api(`/api/listings/${id}/save`, { method: 'POST' });
    }
    load();
  };

  const startChat = async (initial) => {
    if (!user) return nav('/login');
    setBusy(true);
    try {
      const data = await api('/api/chats', { method: 'POST', body: { listing_id: listing.id, message: initial } });
      nav(`/chats/${data.chat.id}`);
    } finally { setBusy(false); }
  };

  const submitOffer = async (e) => {
    e.preventDefault();
    if (!offerAmount) return;
    setBusy(true);
    try {
      await api('/api/offers', { method: 'POST', body: { listing_id: listing.id, amount: parseFloat(offerAmount) } });
      setShowOffer(false);
      setOfferAmount('');
      alert('Offer sent!');
    } catch (e) {
      alert(e.message);
    } finally { setBusy(false); }
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!reportReason) return;
    setBusy(true);
    try {
      await api('/api/reports', { method: 'POST', body: { listing_id: listing.id, reason: reportReason, details: reportDetails } });
      setShowReport(false);
      setReportReason(''); setReportDetails('');
      alert('Report submitted. Thank you!');
    } catch (e) { alert(e.message); }
    finally { setBusy(false); }
  };

  const buyNow = async () => {
    if (!user) return nav('/login');
    if (!confirm('Create a purchase request for this listing?')) return;
    setBusy(true);
    try {
      const data = await api('/api/transactions', { method: 'POST', body: { listing_id: listing.id, payment_method: 'manual_payment', delivery_method: 'meet_up' } });
      nav(`/transactions/${data.transaction.id}`);
    } catch (e) { alert(e.message); }
    finally { setBusy(false); }
  };

  const images = listing.images?.length ? listing.images : [`https://picsum.photos/seed/zm-${listing.id}/600/600`];

  return (
    <div className="container-app py-6">
      <div className="grid lg:grid-cols-[1fr_380px] gap-6">
        <div>
          <div className="card overflow-hidden">
            <div className="aspect-square bg-gray-100">
              <img src={images[activeImg]} alt={listing.title} className="w-full h-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto no-scrollbar">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden ring-2 ${i === activeImg ? 'ring-brand-500' : 'ring-transparent'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5 mt-4">
            <h1 className="text-2xl font-bold">{listing.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="badge bg-brand-50 text-brand-700">{conditionLabels[listing.condition]}</span>
              {listing.category && <span className="badge bg-gray-100 text-gray-700">{listing.category.icon} {listing.category.name}</span>}
              {listing.location && <span className="text-sm text-gray-500">📍 {listing.location}</span>}
              <span className="text-sm text-gray-500">· 👁 {listing.views_count} views</span>
            </div>
            <div className="mt-4 text-3xl font-extrabold text-gray-900">${Number(listing.price).toLocaleString()}</div>
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Description</h3>
              <p className="text-gray-700 whitespace-pre-line">{listing.description || 'No description provided.'}</p>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          {listing.seller && (
            <div className="card p-5">
              <Link to={`/profile/${listing.seller.id}`} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-lg">
                  {listing.seller.name?.[0]}
                </div>
                <div>
                  <div className="font-semibold">{listing.seller.name}</div>
                  <div className="text-xs text-gray-500">
                    {listing.seller.location} {listing.seller.rating_average > 0 && <>· ⭐ {Number(listing.seller.rating_average).toFixed(1)}</>}
                  </div>
                </div>
              </Link>
            </div>
          )}

          {isOwner ? (
            <div className="card p-5 space-y-2">
              <p className="text-sm text-gray-500">This is your listing</p>
              <Link to={`/listings/${listing.id}/edit`} className="btn-secondary w-full">Edit listing</Link>
              {listing.status === 'active' && (
                <>
                  <button onClick={async () => { await api(`/api/listings/${listing.id}/status`, { method: 'PATCH', body: { status: 'reserved' } }); load(); }} className="btn-secondary w-full">Mark reserved</button>
                  <button onClick={async () => { await api(`/api/listings/${listing.id}/status`, { method: 'PATCH', body: { status: 'sold' } }); load(); }} className="btn-secondary w-full">Mark sold</button>
                </>
              )}
              <button onClick={async () => {
                if (!confirm('Boost this listing for 7 days?')) return;
                await api(`/api/listings/${listing.id}/boost`, { method: 'POST', body: { type: 'boost', days: 7 } });
                load();
                alert('Listing boosted!');
              }} className="btn-primary w-full">🚀 Boost listing</button>
            </div>
          ) : (
            <div className="card p-5 space-y-2">
              <button disabled={busy || isSold} onClick={() => startChat(`Hi, is this still available?`)} className="btn-primary w-full">💬 Chat with seller</button>
              <button disabled={busy || isSold} onClick={() => setShowOffer(true)} className="btn-secondary w-full">💰 Make offer</button>
              <button disabled={busy || isSold} onClick={buyNow} className="btn-secondary w-full">🛒 Buy now</button>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={toggleSave} className="btn-ghost text-sm">{listing.saved ? '♥ Saved' : '♡ Save'}</button>
                <button onClick={() => setShowReport(true)} className="btn-ghost text-sm text-red-600">⚠ Report</button>
              </div>
              {isSold && <div className="text-center text-sm text-red-600 font-medium">This listing is no longer available</div>}
            </div>
          )}
        </aside>
      </div>

      {showOffer && (
        <Modal onClose={() => setShowOffer(false)} title="Make an offer">
          <form onSubmit={submitOffer} className="space-y-3">
            <div>
              <label className="label">Your offer</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                <input type="number" min="0" step="0.01" required value={offerAmount} onChange={e => setOfferAmount(e.target.value)} className="input pl-7" placeholder={listing.price} />
              </div>
              <p className="text-xs text-gray-500 mt-1">Listed at ${Number(listing.price).toLocaleString()}</p>
            </div>
            <button disabled={busy} className="btn-primary w-full">Send offer</button>
          </form>
        </Modal>
      )}
      {showReport && (
        <Modal onClose={() => setShowReport(false)} title="Report listing">
          <form onSubmit={submitReport} className="space-y-3">
            <div>
              <label className="label">Reason</label>
              <select required value={reportReason} onChange={e => setReportReason(e.target.value)} className="input">
                <option value="">Select reason</option>
                <option>Counterfeit / fake</option>
                <option>Prohibited item</option>
                <option>Misleading description</option>
                <option>Spam / scam</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="label">Details</label>
              <textarea value={reportDetails} onChange={e => setReportDetails(e.target.value)} rows={3} className="input" placeholder="Tell us more..." />
            </div>
            <button disabled={busy} className="btn-danger w-full">Submit report</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
