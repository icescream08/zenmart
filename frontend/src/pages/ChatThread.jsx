import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ChatThread() {
  const { id } = useParams();
  const { user } = useAuth();
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  const load = () => api(`/api/chats/${id}`).then(d => { setChat(d.chat); setMessages(d.messages); });
  useEffect(() => { load(); }, [id]);
  useEffect(() => { const t = setInterval(load, 5000); return () => clearInterval(t); }, [id]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  if (!chat) return <div className="container-app py-12 text-center text-gray-500">Loading...</div>;

  const other = chat.buyer_id === user.id ? { id: chat.seller_id, name: chat.seller_name } : { id: chat.buyer_id, name: chat.buyer_name };

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await api(`/api/chats/${id}/messages`, { method: 'POST', body: { message: text } });
      setText('');
      load();
    } finally { setBusy(false); }
  };

  return (
    <div className="container-app py-4 max-w-3xl">
      <div className="card flex flex-col h-[calc(100vh-9rem)]">
        <header className="p-4 border-b border-gray-100 flex items-center gap-3">
          <Link to="/chats" className="text-gray-500 hover:text-gray-900">←</Link>
          <Link to={`/profile/${other.id}`} className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold">{other.name?.[0]}</div>
            <div className="min-w-0">
              <div className="font-medium line-clamp-1">{other.name}</div>
              <div className="text-xs text-gray-500 line-clamp-1">{chat.listing_title}</div>
            </div>
          </Link>
          <Link to={`/product/${chat.listing_id}`} className="hidden sm:flex items-center gap-2 hover:bg-gray-50 rounded-lg px-2 py-1">
            <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden">{chat.listing_image && <img src={chat.listing_image} alt="" className="w-full h-full object-cover" />}</div>
            <div className="text-right">
              <div className="text-xs text-gray-500 line-clamp-1 max-w-[140px]">{chat.listing_title}</div>
              <div className="text-sm font-bold">${chat.listing_price}</div>
            </div>
          </Link>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
          {messages.length === 0 && <div className="text-center text-sm text-gray-400 py-8">Say hello 👋</div>}
          {messages.map(m => {
            const mine = m.sender_id === user.id;
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${mine ? 'bg-brand-600 text-white rounded-br-sm' : 'bg-white border border-gray-200 rounded-bl-sm'}`}>
                  <div>{m.message}</div>
                  <div className={`text-[10px] mt-0.5 ${mine ? 'text-brand-100' : 'text-gray-400'}`}>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={send} className="p-3 border-t border-gray-100 flex gap-2">
          <input value={text} onChange={e => setText(e.target.value)} className="input" placeholder="Type a message..." />
          <button disabled={busy || !text.trim()} className="btn-primary">Send</button>
        </form>
      </div>
    </div>
  );
}
