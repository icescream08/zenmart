import { Router } from 'express';
import db from '../db.js';
import { asyncHandler, badRequest, notFound } from '../utils/helpers.js';
import { authRequired, adminRequired } from '../middleware/auth.js';

const router = Router();
router.use(authRequired, adminRequired);

router.get('/analytics', (req, res) => {
  const totalUsers = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  const totalListings = db.prepare('SELECT COUNT(*) AS c FROM listings').get().c;
  const activeListings = db.prepare("SELECT COUNT(*) AS c FROM listings WHERE status = 'active'").get().c;
  const soldListings = db.prepare("SELECT COUNT(*) AS c FROM listings WHERE status = 'sold'").get().c;
  const totalTransactions = db.prepare('SELECT COUNT(*) AS c FROM transactions').get().c;
  const completedTransactions = db.prepare("SELECT COUNT(*) AS c FROM transactions WHERE status = 'completed'").get().c;
  const totalReports = db.prepare('SELECT COUNT(*) AS c FROM reports').get().c;
  const pendingReports = db.prepare("SELECT COUNT(*) AS c FROM reports WHERE status = 'pending'").get().c;
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(amount), 0) AS s FROM transactions WHERE status = 'completed'").get().s;
  res.json({
    totalUsers, totalListings, activeListings, soldListings,
    totalTransactions, completedTransactions, totalReports, pendingReports,
    totalRevenue
  });
});

router.get('/users', (req, res) => {
  const rows = db.prepare('SELECT id, name, email, role, is_banned, is_premium, rating_average, location, created_at FROM users ORDER BY created_at DESC').all();
  res.json({ users: rows });
});

router.patch('/users/:id/ban', (req, res) => {
  const id = parseInt(req.params.id);
  const { banned = true } = req.body || {};
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!u) return notFound(res);
  if (u.role === 'admin') return badRequest(res, 'Cannot ban admin');
  db.prepare('UPDATE users SET is_banned = ? WHERE id = ?').run(banned ? 1 : 0, id);
  if (banned) {
    db.prepare('INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)')
      .run(id, 'admin_warning', 'Account banned', 'Your account has been banned by an administrator');
  }
  res.json({ ok: true, banned });
});

router.patch('/users/:id/premium', (req, res) => {
  const id = parseInt(req.params.id);
  const { premium = true } = req.body || {};
  db.prepare('UPDATE users SET is_premium = ? WHERE id = ?').run(premium ? 1 : 0, id);
  res.json({ ok: true });
});

router.get('/listings', (req, res) => {
  const rows = db.prepare(`
    SELECT l.*, u.name AS seller_name, c.name AS category_name,
      (SELECT url FROM listing_images WHERE listing_id = l.id ORDER BY position ASC LIMIT 1) AS image
    FROM listings l
    INNER JOIN users u ON u.id = l.seller_id
    LEFT JOIN categories c ON c.id = l.category_id
    ORDER BY l.created_at DESC
  `).all();
  res.json({ listings: rows });
});

router.delete('/listings/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const info = db.prepare("UPDATE listings SET status = 'deleted' WHERE id = ?").run(id);
  if (!info.changes) return notFound(res);
  res.json({ ok: true });
});

router.get('/reports', (req, res) => {
  const { status } = req.query;
  let where = '1=1';
  const params = [];
  if (status) { where = 'r.status = ?'; params.push(status); }
  const rows = db.prepare(`
    SELECT r.*, u.name AS reporter_name,
      ru.name AS reported_user_name,
      l.title AS listing_title
    FROM reports r
    INNER JOIN users u ON u.id = r.reporter_id
    LEFT JOIN users ru ON ru.id = r.reported_user_id
    LEFT JOIN listings l ON l.id = r.listing_id
    WHERE ${where}
    ORDER BY r.created_at DESC
  `).all(...params);
  res.json({ reports: rows });
});

router.patch('/reports/:id/resolve', (req, res) => {
  const id = parseInt(req.params.id);
  const { status = 'resolved' } = req.body || {};
  if (!['pending', 'reviewed', 'resolved'].includes(status)) return badRequest(res, 'invalid status');
  const info = db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(status, id);
  if (!info.changes) return notFound(res);
  res.json({ ok: true });
});

export default router;
