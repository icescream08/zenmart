import { Router } from 'express';
import db from '../db.js';
import { asyncHandler, badRequest, notFound, forbidden, publicUser } from '../utils/helpers.js';
import { authRequired } from '../middleware/auth.js';
import { recalcUserRating } from './transactions.js';

const router = Router();

router.post('/', authRequired, asyncHandler(async (req, res) => {
  const { transaction_id, rating, comment } = req.body || {};
  if (!transaction_id || !rating) return badRequest(res, 'transaction_id and rating required');
  const r = parseInt(rating);
  if (r < 1 || r > 5) return badRequest(res, 'rating 1-5');
  const tx = db.prepare('SELECT * FROM transactions WHERE id = ?').get(parseInt(transaction_id));
  if (!tx) return notFound(res, 'Transaction not found');
  if (tx.status !== 'completed') return badRequest(res, 'Transaction not completed');
  if (tx.buyer_id !== req.user.id && tx.seller_id !== req.user.id) return forbidden(res);
  const reviewedId = tx.buyer_id === req.user.id ? tx.seller_id : tx.buyer_id;
  const existing = db.prepare('SELECT id FROM reviews WHERE transaction_id = ? AND reviewer_id = ?').get(tx.id, req.user.id);
  if (existing) return badRequest(res, 'Already reviewed');
  const info = db.prepare(`
    INSERT INTO reviews (transaction_id, reviewer_id, reviewed_user_id, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `).run(tx.id, req.user.id, reviewedId, r, comment || null);
  recalcUserRating(reviewedId);
  db.prepare('INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, ?, ?, ?, ?)')
    .run(reviewedId, 'review_received', 'New review', `${req.user.name} left you a ${r}-star review`, `/profile/${reviewedId}`);
  res.json({ review: db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid) });
}));

router.get('/user/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const rows = db.prepare(`
    SELECT r.*, u.name AS reviewer_name, u.avatar AS reviewer_avatar
    FROM reviews r
    INNER JOIN users u ON u.id = r.reviewer_id
    WHERE r.reviewed_user_id = ?
    ORDER BY r.created_at DESC
  `).all(id);
  res.json({ reviews: rows });
});

export default router;
