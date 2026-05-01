import { Router } from 'express';
import db from '../db.js';
import { asyncHandler, badRequest, notFound, forbidden } from '../utils/helpers.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

function notify(userId, type, title, message, link) {
  db.prepare('INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, ?, ?, ?, ?)').run(userId, type, title, message, link || null);
}

router.get('/', authRequired, (req, res) => {
  const { role = 'all' } = req.query;
  let where = '1=1';
  const params = [];
  if (role === 'buyer') { where = 'o.buyer_id = ?'; params.push(req.user.id); }
  else if (role === 'seller') { where = 'o.seller_id = ?'; params.push(req.user.id); }
  else { where = '(o.buyer_id = ? OR o.seller_id = ?)'; params.push(req.user.id, req.user.id); }
  const rows = db.prepare(`
    SELECT o.*, l.title AS listing_title, l.price AS listing_price,
      (SELECT url FROM listing_images WHERE listing_id = o.listing_id ORDER BY position ASC LIMIT 1) AS listing_image,
      bu.name AS buyer_name, su.name AS seller_name
    FROM offers o
    INNER JOIN listings l ON l.id = o.listing_id
    INNER JOIN users bu ON bu.id = o.buyer_id
    INNER JOIN users su ON su.id = o.seller_id
    WHERE ${where}
    ORDER BY o.created_at DESC
  `).all(...params);
  res.json({ offers: rows });
});

router.post('/', authRequired, asyncHandler(async (req, res) => {
  const { listing_id, amount } = req.body || {};
  if (!listing_id || amount == null) return badRequest(res, 'listing_id and amount required');
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(parseInt(listing_id));
  if (!listing) return notFound(res);
  if (listing.seller_id === req.user.id) return badRequest(res, 'Cannot offer on own listing');
  if (listing.status !== 'active') return badRequest(res, 'Listing not available');
  const amt = parseFloat(amount);
  if (!(amt > 0)) return badRequest(res, 'Invalid amount');
  const info = db.prepare(`
    INSERT INTO offers (listing_id, buyer_id, seller_id, amount, status)
    VALUES (?, ?, ?, ?, 'pending')
  `).run(listing.id, req.user.id, listing.seller_id, amt);
  notify(listing.seller_id, 'new_offer', 'New offer', `${req.user.name} offered $${amt} for "${listing.title}"`, `/offers`);
  res.json({ offer: db.prepare('SELECT * FROM offers WHERE id = ?').get(info.lastInsertRowid) });
}));

router.patch('/:id/accept', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(id);
  if (!offer) return notFound(res);
  if (offer.seller_id !== req.user.id) return forbidden(res);
  if (offer.status !== 'pending' && offer.status !== 'countered') return badRequest(res, 'Cannot accept');
  db.prepare("UPDATE offers SET status = 'accepted' WHERE id = ?").run(id);
  // Create transaction
  const finalAmount = offer.counter_amount || offer.amount;
  const txInfo = db.prepare(`
    INSERT INTO transactions (listing_id, buyer_id, seller_id, offer_id, status, amount)
    VALUES (?, ?, ?, ?, 'accepted', ?)
  `).run(offer.listing_id, offer.buyer_id, offer.seller_id, offer.id, finalAmount);
  db.prepare("UPDATE listings SET status = 'reserved' WHERE id = ?").run(offer.listing_id);
  notify(offer.buyer_id, 'offer_accepted', 'Offer accepted', `Your offer of $${finalAmount} was accepted`, `/transactions/${txInfo.lastInsertRowid}`);
  res.json({ ok: true, transaction_id: txInfo.lastInsertRowid });
});

router.patch('/:id/reject', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(id);
  if (!offer) return notFound(res);
  if (offer.seller_id !== req.user.id) return forbidden(res);
  db.prepare("UPDATE offers SET status = 'rejected' WHERE id = ?").run(id);
  notify(offer.buyer_id, 'offer_rejected', 'Offer rejected', `Your offer of $${offer.amount} was rejected`, `/offers`);
  res.json({ ok: true });
});

router.patch('/:id/counter', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const { counter_amount } = req.body || {};
  if (counter_amount == null) return badRequest(res, 'counter_amount required');
  const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(id);
  if (!offer) return notFound(res);
  if (offer.seller_id !== req.user.id) return forbidden(res);
  db.prepare("UPDATE offers SET status = 'countered', counter_amount = ? WHERE id = ?").run(parseFloat(counter_amount), id);
  notify(offer.buyer_id, 'offer_countered', 'Counter offer', `Seller countered with $${counter_amount}`, `/offers`);
  res.json({ ok: true });
});

router.patch('/:id/cancel', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(id);
  if (!offer) return notFound(res);
  if (offer.buyer_id !== req.user.id) return forbidden(res);
  db.prepare("UPDATE offers SET status = 'cancelled' WHERE id = ?").run(id);
  res.json({ ok: true });
});

export default router;
