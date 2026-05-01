import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ChatInbox() {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  useEffect(() => { api('/api/chats').then(d => setChats(d.chats)); }, []);

  return (
    <div className="container-app py-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>
      {chats.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">No conversations yet.</div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {chats.map(c => {
            const other = c.buyer_id === user.id ? { name: c.seller_name, avatar: c.seller_avatar } : { name: c.buyer_name, avatar: c.buyer_avatar };
            return (
              <Link key={c.id} to={`/chats/${c.id}`} className="flex items-center gap-3 p-4 hover:bg-gray-50">
                <div className="w-12 h-12 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                  {c.listing_image && <img src={c.listing_image} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium line-clamp-1">{other.name}</span>
                    <span className="text-xs text-gray-500">{c.last_message_at ? new Date(c.last_message_at).toLocaleDateString() : ''}</span>
                  </div>
                  <div className="text-sm text-gray-500 line-clamp-1">{c.listing_title}</div>
                  <div className="text-sm text-gray-700 line-clamp-1">{c.last_message || <span className="italic text-gray-400">No messages yet</span>}</div>
                </div>
                {c.unread_count > 0 && (
                  <span className="badge bg-brand-600 text-white">{c.unread_count}</span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
