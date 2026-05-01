import { Router } from 'express';
import db from '../db.js';
import { notFound, publicUser } from '../utils/helpers.js';

const router = Router();

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!u) return notFound(res);
  const stats = {
    listings_count: db.prepare("SELECT COUNT(*) AS c FROM listings WHERE seller_id = ? AND status != 'deleted'").get(id).c,
    active_listings: db.prepare("SELECT COUNT(*) AS c FROM listings WHERE seller_id = ? AND status = 'active'").get(id).c,
    sold_count: db.prepare("SELECT COUNT(*) AS c FROM listings WHERE seller_id = ? AND status = 'sold'").get(id).c,
    reviews_count: db.prepare('SELECT COUNT(*) AS c FROM reviews WHERE reviewed_user_id = ?').get(id).c,
  };
  res.json({ user: publicUser(u), stats });
});

router.get('/:id/reviews', (req, res) => {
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
