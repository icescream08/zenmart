import { Router } from 'express';
import db from '../db.js';
import { asyncHandler, badRequest, notFound } from '../utils/helpers.js';
import { authRequired, adminRequired } from '../middleware/auth.js';

const router = Router();

router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT c.*, (SELECT COUNT(*) FROM listings l WHERE l.category_id = c.id AND l.status = 'active') AS listings_count
    FROM categories c ORDER BY c.name ASC
  `).all();
  res.json({ categories: rows });
});

function slugify(name) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

router.post('/', authRequired, adminRequired, asyncHandler(async (req, res) => {
  const { name, icon } = req.body || {};
  if (!name) return badRequest(res, 'name required');
  const slug = slugify(name);
  try {
    const info = db.prepare('INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)').run(name.trim(), slug, icon || null);
    res.json({ category: db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid) });
  } catch (e) {
    return badRequest(res, 'Category exists');
  }
}));

router.put('/:id', authRequired, adminRequired, (req, res) => {
  const { name, icon } = req.body || {};
  const id = parseInt(req.params.id);
  const cat = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!cat) return notFound(res);
  const newName = name || cat.name;
  const slug = slugify(newName);
  db.prepare('UPDATE categories SET name = ?, slug = ?, icon = COALESCE(?, icon) WHERE id = ?').run(newName, slug, icon ?? null, id);
  res.json({ category: db.prepare('SELECT * FROM categories WHERE id = ?').get(id) });
});

router.delete('/:id', authRequired, adminRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const info = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  if (!info.changes) return notFound(res);
  res.json({ ok: true });
});

export default router;
