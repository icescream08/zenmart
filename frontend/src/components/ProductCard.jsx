import { Link } from 'react-router-dom';

const conditionLabels = { new: 'New', like_new: 'Like New', used: 'Used' };

export default function ProductCard({ listing }) {
  const img = listing.images?.[0] || `https://picsum.photos/seed/zm-${listing.id}/600/600`;
  const isReserved = listing.status === 'reserved';
  const isSold = listing.status === 'sold';
  return (
    <Link to={`/product/${listing.id}`} className="card overflow-hidden group hover:shadow-md transition block">
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        <img src={img} alt={listing.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        {listing.is_featured ? (
          <span className="absolute top-2 left-2 badge bg-amber-100 text-amber-800">⭐ Featured</span>
        ) : listing.is_boosted ? (
          <span className="absolute top-2 left-2 badge bg-brand-100 text-brand-700">🚀 Boosted</span>
        ) : null}
        {(isReserved || isSold) && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="badge bg-white text-gray-900 text-sm uppercase tracking-wide">
              {isReserved ? 'Reserved' : 'Sold'}
            </span>
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 min-h-[2.5rem]">{listing.title}</h3>
        <div className="mt-1.5 text-base font-bold text-gray-900">${Number(listing.price).toLocaleString()}</div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
          <span className="badge bg-gray-100 text-gray-700">{conditionLabels[listing.condition] || listing.condition}</span>
          {listing.location && <span>· {listing.location}</span>}
        </div>
        {listing.seller && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
            <div className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[10px] font-semibold">
              {listing.seller.name?.[0] || '?'}
            </div>
            <span className="truncate">{listing.seller.name}</span>
            {listing.seller.rating_average > 0 && <span>· ⭐ {Number(listing.seller.rating_average).toFixed(1)}</span>}
          </div>
        )}
      </div>
    </Link>
  );
}
