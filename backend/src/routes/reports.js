import { Router } from 'express';
import db from '../db.js';
import { asyncHandler, badRequest } from '../utils/helpers.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/', authRequired, asyncHandler(async (req, res) => {
  const { listing_id, reported_user_id, reason, details } = req.body || {};
  if (!reason) return badRequest(res, 'reason required');
  if (!listing_id && !reported_user_id) return badRequest(res, 'listing_id or reported_user_id required');
  const info = db.prepare(`
    INSERT INTO reports (reporter_id, listing_id, reported_user_id, reason, details, status)
    VALUES (?, ?, ?, ?, ?, 'pending')
  `).run(req.user.id, listing_id || null, reported_user_id || null, reason, details || null);
  res.json({ report: db.prepare('SELECT * FROM reports WHERE id = ?').get(info.lastInsertRowid) });
}));

export default router;
