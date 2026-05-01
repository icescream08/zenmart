import { Router } from 'express';
import db from '../db.js';
import { asyncHandler, badRequest, notFound, forbidden } from '../utils/helpers.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

function notify(userId, type, title, message, link) {
  db.prepare('INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, ?, ?, ?, ?)').run(userId, type, title, message, link || null);
}

router.get('/', authRequired, (req, res) => {
  const rows = db.prepare(`
    SELECT c.*,
      l.title AS listing_title,
      (SELECT url FROM listing_images WHERE listing_id = c.listing_id ORDER BY position ASC LIMIT 1) AS listing_image,
      l.price AS listing_price,
      l.status AS listing_status,
      bu.name AS buyer_name, bu.avatar AS buyer_avatar,
      su.name AS seller_name, su.avatar AS seller_avatar,
      (SELECT message FROM messages WHERE chat_id = c.id ORDER BY created_at DESC LIMIT 1) AS last_message,
      (SELECT created_at FROM messages WHERE chat_id = c.id ORDER BY created_at DESC LIMIT 1) AS last_message_at,
      (SELECT COUNT(*) FROM messages WHERE chat_id = c.id AND is_read = 0 AND sender_id != ?) AS unread_count
    FROM chats c
    INNER JOIN listings l ON l.id = c.listing_id
    INNER JOIN users bu ON bu.id = c.buyer_id
    INNER JOIN users su ON su.id = c.seller_id
    WHERE c.buyer_id = ? OR c.seller_id = ?
    ORDER BY COALESCE(last_message_at, c.created_at) DESC
  `).all(req.user.id, req.user.id, req.user.id);
  res.json({ chats: rows });
});

router.get('/:id', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const chat = db.prepare(`
    SELECT c.*,
      l.title AS listing_title, l.price AS listing_price, l.status AS listing_status,
      (SELECT url FROM listing_images WHERE listing_id = c.listing_id ORDER BY position ASC LIMIT 1) AS listing_image,
      bu.name AS buyer_name, bu.avatar AS buyer_avatar,
      su.name AS seller_name, su.avatar AS seller_avatar
    FROM chats c
    INNER JOIN listings l ON l.id = c.listing_id
    INNER JOIN users bu ON bu.id = c.buyer_id
    INNER JOIN users su ON su.id = c.seller_id
    WHERE c.id = ?
  `).get(id);
  if (!chat) return notFound(res);
  if (chat.buyer_id !== req.user.id && chat.seller_id !== req.user.id) return forbidden(res);
  const messages = db.prepare('SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at ASC').all(id);
  db.prepare('UPDATE messages SET is_read = 1 WHERE chat_id = ? AND sender_id != ?').run(id, req.user.id);
  res.json({ chat, messages });
});

router.post('/', authRequired, asyncHandler(async (req, res) => {
  const { listing_id, message } = req.body || {};
  if (!listing_id) return badRequest(res, 'listing_id required');
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(parseInt(listing_id));
  if (!listing) return notFound(res, 'Listing not found');
  if (listing.seller_id === req.user.id) return badRequest(res, 'Cannot chat on own listing');

  let chat = db.prepare('SELECT * FROM chats WHERE listing_id = ? AND buyer_id = ?').get(listing.id, req.user.id);
  if (!chat) {
    const info = db.prepare('INSERT INTO chats (listing_id, buyer_id, seller_id) VALUES (?, ?, ?)').run(listing.id, req.user.id, listing.seller_id);
    chat = db.prepare('SELECT * FROM chats WHERE id = ?').get(info.lastInsertRowid);
  }
  if (message) {
    db.prepare('INSERT INTO messages (chat_id, sender_id, message) VALUES (?, ?, ?)').run(chat.id, req.user.id, message);
    notify(listing.seller_id, 'new_message', 'New message', `${req.user.name}: ${message.slice(0, 60)}`, `/chats/${chat.id}`);
  }
  res.json({ chat });
}));

router.post('/:id/messages', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const { message } = req.body || {};
  if (!message || !message.trim()) return badRequest(res, 'message required');
  const chat = db.prepare('SELECT * FROM chats WHERE id = ?').get(id);
  if (!chat) return notFound(res);
  if (chat.buyer_id !== req.user.id && chat.seller_id !== req.user.id) return forbidden(res);
  const info = db.prepare('INSERT INTO messages (chat_id, sender_id, message) VALUES (?, ?, ?)').run(id, req.user.id, message.trim());
  const recipient = chat.buyer_id === req.user.id ? chat.seller_id : chat.buyer_id;
  notify(recipient, 'new_message', 'New message', `${req.user.name}: ${message.trim().slice(0, 60)}`, `/chats/${id}`);
  const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(info.lastInsertRowid);
  res.json({ message: msg });
});

router.get('/unread/count', authRequired, (req, res) => {
  const row = db.prepare(`
    SELECT COUNT(*) AS c
    FROM messages m
    INNER JOIN chats c ON c.id = m.chat_id
    WHERE m.is_read = 0 AND m.sender_id != ?
      AND (c.buyer_id = ? OR c.seller_id = ?)
  `).get(req.user.id, req.user.id, req.user.id);
  res.json({ unread: row.c });
});

export default router;
