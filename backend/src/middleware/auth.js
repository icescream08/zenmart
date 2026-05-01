import db from '../db.js';
import { verifyToken, unauthorized, forbidden } from '../utils/helpers.js';

export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return unauthorized(res, 'Missing token');
  try {
    const payload = verifyToken(token);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user) return unauthorized(res, 'Invalid user');
    if (user.is_banned) return forbidden(res, 'Account banned');
    req.user = user;
    next();
  } catch (e) {
    return unauthorized(res, 'Invalid token');
  }
}

export function authOptional(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const payload = verifyToken(token);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (user && !user.is_banned) req.user = user;
  } catch {
    // ignore
  }
  next();
}

export function adminRequired(req, res, next) {
  if (!req.user) return unauthorized(res);
  if (req.user.role !== 'admin') return forbidden(res, 'Admin only');
  next();
}
