import { Router } from 'express';
import db from '../db.js';
import { asyncHandler, badRequest, notFound, forbidden } from '../utils/helpers.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

const PAYMENT_METHODS = ['cash_on_delivery', 'meet_up_payment', 'bank_transfer', 'manual_payment'];
const DELIVERY_METHODS = ['meet_up', 'delivery', 'pick_up'];

function notify(userId, type, title, message, link) {
  db.prepare('INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, ?, ?, ?, ?)').run(userId, type, title, message, link || null);
}

function recalcUserRating(userId) {
  const row = db.prepare('SELECT AVG(rating) AS avg FROM reviews WHERE reviewed_user_id = ?').get(userId);
  db.prepare('UPDATE users SET rating_average = ? WHERE id = ?').run(row.avg || 0, userId);
}

router.get('/', authRequired, (req, res) => {
  const { role = 'all' } = req.query;
  let where = '(t.buyer_id = ? OR t.seller_id = ?)';
  const params = [req.user.id, req.user.id];
  if (role === 'buyer') { where = 't.buyer_id = ?'; params.length = 0; params.push(req.user.id); }
  else if (role === 'seller') { where = 't.seller_id = ?'; params.length = 0; params.push(req.user.id); }
  const rows = db.prepare(`
    SELECT t.*, l.title AS listing_title,
      (SELECT url FROM listing_images WHERE listing_id = t.listing_id ORDER BY position ASC LIMIT 1) AS listing_image,
      bu.name AS buyer_name, su.name AS seller_name
    FROM transactions t
    INNER JOIN listings l ON l.id = t.listing_id
    INNER JOIN users bu ON bu.id = t.buyer_id
    INNER JOIN users su ON su.id = t.seller_id
    WHERE ${where}
    ORDER BY t.created_at DESC
  `).all(...params);
  res.json({ transactions: rows });
});

router.get('/:id', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const tx = db.prepare(`
    SELECT t.*, l.title AS listing_title, l.price AS listing_price,
      (SELECT url FROM listing_images WHERE listing_id = t.listing_id ORDER BY position ASC LIMIT 1) AS listing_image,
      bu.name AS buyer_name, su.name AS seller_name
    FROM transactions t
    INNER JOIN listings l ON l.id = t.listing_id
    INNER JOIN users bu ON bu.id = t.buyer_id
    INNER JOIN users su ON su.id = t.seller_id
    WHERE t.id = ?
  `).get(id);
  if (!tx) return notFound(res);
  if (tx.buyer_id !== req.user.id && tx.seller_id !== req.user.id && req.user.role !== 'admin') return forbidden(res);
  const reviews = db.prepare('SELECT * FROM reviews WHERE transaction_id = ?').all(id);
  res.json({ transaction: tx, reviews });
});

router.post('/', authRequired, asyncHandler(async (req, res) => {
  const { listing_id, payment_method, delivery_method, offer_id } = req.body || {};
  if (!listing_id) return badRequest(res, 'listing_id required');
  if (payment_method && !PAYMENT_METHODS.includes(payment_method)) return badRequest(res, 'invalid payment_method');
  if (delivery_method && !DELIVERY_METHODS.includes(delivery_method)) return badRequest(res, 'invalid delivery_method');
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(parseInt(listing_id));
  if (!listing) return notFound(res);
  if (listing.seller_id === req.user.id) return badRequest(res, 'Cannot buy own listing');
  const amount = listing.price;
  const info = db.prepare(`
    INSERT INTO transactions (listing_id, buyer_id, seller_id, offer_id, status, payment_method, delivery_method, amount)
    VALUES (?, ?, ?, ?, 'pending', ?, ?, ?)
  `).run(listing.id, req.user.id, listing.seller_id, offer_id || null, payment_method || null, delivery_method || null, amount);
  notify(listing.seller_id, 'new_transaction', 'New purchase request', `${req.user.name} wants to buy "${listing.title}"`, `/transactions/${info.lastInsertRowid}`);
  res.json({ transaction: db.prepare('SELECT * FROM transactions WHERE id = ?').get(info.lastInsertRowid) });
}));

router.patch('/:id/status', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const { status, payment_method, delivery_method } = req.body || {};
  const allowed = ['pending', 'accepted', 'reserved', 'completed', 'cancelled'];
  if (status && !allowed.includes(status)) return badRequest(res, 'invalid status');
  const tx = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
  if (!tx) return notFound(res);
  if (tx.buyer_id !== req.user.id && tx.seller_id !== req.user.id && req.user.role !== 'admin') return forbidden(res);
  db.prepare(`
    UPDATE transactions SET
      status = COALESCE(?, status),
      payment_method = COALESCE(?, payment_method),
      delivery_method = COALESCE(?, delivery_method)
    WHERE id = ?
  `).run(status ?? null, payment_method ?? null, delivery_method ?? null, id);
  if (status === 'completed') {
    db.prepare("UPDATE listings SET status = 'sold' WHERE id = ?").run(tx.listing_id);
    notify(tx.buyer_id === req.user.id ? tx.seller_id : tx.buyer_id, 'listing_sold', 'Transaction completed', 'Please leave a review!', `/transactions/${id}`);
  } else if (status === 'reserved') {
    db.prepare("UPDATE listings SET status = 'reserved' WHERE id = ?").run(tx.listing_id);
  } else if (status === 'cancelled') {
    db.prepare("UPDATE listings SET status = 'active' WHERE id = ?").run(tx.listing_id);
  }
  res.json({ ok: true });
});

export default router;
export { recalcUserRating };
