import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { signToken, publicUser, asyncHandler, badRequest } from '../utils/helpers.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, location } = req.body || {};
  if (!name || !email || !password) return badRequest(res, 'name, email, password required');
  if (password.length < 6) return badRequest(res, 'password must be at least 6 chars');
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) return badRequest(res, 'Email already registered');
  const hash = await bcrypt.hash(password, 10);
  const info = db.prepare(`
    INSERT INTO users (name, email, password_hash, location, role)
    VALUES (?, ?, ?, ?, 'user')
  `).run(name.trim(), email.toLowerCase().trim(), hash, location || null);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  const token = signToken({ sub: user.id, role: user.role });
  res.json({ token, user: publicUser(user) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return badRequest(res, 'email and password required');
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  if (user.is_banned) return res.status(403).json({ error: 'Account banned' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = signToken({ sub: user.id, role: user.role });
  res.json({ token, user: publicUser(user) });
}));

router.get('/me', authRequired, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.put('/me', authRequired, asyncHandler(async (req, res) => {
  const { name, location, bio, avatar } = req.body || {};
  db.prepare(`
    UPDATE users SET
      name = COALESCE(?, name),
      location = COALESCE(?, location),
      bio = COALESCE(?, bio),
      avatar = COALESCE(?, avatar)
    WHERE id = ?
  `).run(name ?? null, location ?? null, bio ?? null, avatar ?? null, req.user.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: publicUser(user) });
}));

router.put('/me/password', authRequired, asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body || {};
  if (!current_password || !new_password) return badRequest(res, 'both passwords required');
  if (new_password.length < 6) return badRequest(res, 'new password too short');
  const ok = await bcrypt.compare(current_password, req.user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Current password incorrect' });
  const hash = await bcrypt.hash(new_password, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.user.id);
  res.json({ ok: true });
}));

export default router;
