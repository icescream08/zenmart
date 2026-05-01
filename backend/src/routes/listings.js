import { Router } from 'express';
import db from '../db.js';
import { asyncHandler, badRequest, notFound, forbidden, paginate, publicUser } from '../utils/helpers.js';
import { authRequired, authOptional } from '../middleware/auth.js';

const router = Router();

function attachExtras(rows) {
  if (!rows.length) return rows;
  const ids = rows.map(r => r.id);
  const placeholders = ids.map(() => '?').join(',');
  const images = db.prepare(`SELECT listing_id, url, position FROM listing_images WHERE listing_id IN (${placeholders}) ORDER BY position ASC`).all(...ids);
  const sellers = db.prepare(`SELECT id, name, avatar, location, rating_average FROM users WHERE id IN (${[...new Set(rows.map(r => r.seller_id))].map(() => '?').join(',')})`).all(...[...new Set(rows.map(r => r.seller_id))]);
  const cats = db.prepare(`SELECT id, name, slug, icon FROM categories`).all();
  const sellerMap = new Map(sellers.map(s => [s.id, s]));
  const catMap = new Map(cats.map(c => [c.id, c]));
  const imgMap = new Map();
  for (const img of images) {
    if (!imgMap.has(img.listing_id)) imgMap.set(img.listing_id, []);
    imgMap.get(img.listing_id).push(img.url);
  }
  return rows.map(r => ({
    ...r,
    is_featured: !!r.is_featured,
    is_boosted: !!r.is_boosted,
    images: imgMap.get(r.id) || [],
    seller: sellerMap.get(r.seller_id) || null,
    category: catMap.get(r.category_id) || null,
  }));
}

router.get('/', authOptional, (req, res) => {
  const { q, category, category_id, condition, min_price, max_price, location, sort, status, seller_id, featured } = req.query;
  const { limit, offset, page } = paginate(req.query);

  const where = ["l.status = ?"];
  const params = [status || 'active'];

  if (q) { where.push('(l.title LIKE ? OR l.description LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
  if (category_id) { where.push('l.category_id = ?'); params.push(parseInt(category_id)); }
  else if (category) {
    const cat = db.prepare('SELECT id FROM categories WHERE slug = ? OR name = ?').get(category, category);
    if (cat) { where.push('l.category_id = ?'); params.push(cat.id); }
    else { return res.json({ listings: [], total: 0, page: 1 }); }
  }
  if (condition) { where.push('l.condition = ?'); params.push(condition); }
  if (min_price) { where.push('l.price >= ?'); params.push(parseFloat(min_price)); }
  if (max_price) { where.push('l.price <= ?'); params.push(parseFloat(max_price)); }
  if (location) { where.push('l.location LIKE ?'); params.push(`%${location}%`); }
  if (seller_id) { where.push('l.seller_id = ?'); params.push(parseInt(seller_id)); }
  if (featured === '1' || featured === 'true') { where.push('l.is_featured = 1'); }

  let order = 'l.is_boosted DESC, l.is_featured DESC, l.created_at DESC';
  if (sort === 'price_asc') order = 'l.is_boosted DESC, l.price ASC';
  else if (sort === 'price_desc') order = 'l.is_boosted DESC, l.price DESC';
  else if (sort === 'newest') order = 'l.is_boosted DESC, l.created_at DESC';
  else if (sort === 'popular') order = 'l.is_boosted DESC, l.views_count DESC';

  const sql = `
    SELECT l.* FROM listings l
    WHERE ${where.join(' AND ')}
    ORDER BY ${order}
    LIMIT ? OFFSET ?
  `;
  const rows = db.prepare(sql).all(...params, limit, offset);
  const totalRow = db.prepare(`SELECT COUNT(*) as c FROM listings l WHERE ${where.join(' AND ')}`).get(...params);

  res.json({ listings: attachExtras(rows), total: totalRow.c, page, limit });
});

router.get('/:id', authOptional, (req, res) => {
  const id = parseInt(req.params.id);
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!row) return notFound(res);
  // Increment views for non-owners
  if (!req.user || req.user.id !== row.seller_id) {
    db.prepare('UPDATE listings SET views_count = views_count + 1 WHERE id = ?').run(id);
    row.views_count += 1;
  }
  const [enriched] = attachExtras([row]);
  let saved = false;
  if (req.user) {
    const s = db.prepare('SELECT id FROM saved_listings WHERE user_id = ? AND listing_id = ?').get(req.user.id, id);
    saved = !!s;
  }
  res.json({ listing: { ...enriched, saved } });
});

router.post('/', authRequired, asyncHandler(async (req, res) => {
  const { title, description, price, category_id, condition, location, images } = req.body || {};
  if (!title || price == null) return badRequest(res, 'title and price required');
  if (!['new', 'used', 'like_new'].includes(condition || 'used')) return badRequest(res, 'invalid condition');
  const info = db.prepare(`
    INSERT INTO listings (seller_id, title, description, price, category_id, condition, location, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
  `).run(req.user.id, title.trim(), description || null, parseFloat(price), category_id || null, condition || 'used', location || req.user.location || null);
  const listingId = info.lastInsertRowid;
  if (Array.isArray(images)) {
    const stmt = db.prepare('INSERT INTO listing_images (listing_id, url, position) VALUES (?, ?, ?)');
    images.forEach((url, i) => stmt.run(listingId, url, i));
  }
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
  res.json({ listing: attachExtras([row])[0] });
}));

router.put('/:id', authRequired, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!row) return notFound(res);
  if (row.seller_id !== req.user.id && req.user.role !== 'admin') return forbidden(res);
  const { title, description, price, category_id, condition, location, images } = req.body || {};
  db.prepare(`
    UPDATE listings SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      price = COALESCE(?, price),
      category_id = COALESCE(?, category_id),
      condition = COALESCE(?, condition),
      location = COALESCE(?, location),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(title ?? null, description ?? null, price != null ? parseFloat(price) : null, category_id ?? null, condition ?? null, location ?? null, id);
  if (Array.isArray(images)) {
    db.prepare('DELETE FROM listing_images WHERE listing_id = ?').run(id);
    const stmt = db.prepare('INSERT INTO listing_images (listing_id, url, position) VALUES (?, ?, ?)');
    images.forEach((url, i) => stmt.run(id, url, i));
  }
  const updated = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  res.json({ listing: attachExtras([updated])[0] });
}));

router.delete('/:id', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!row) return notFound(res);
  if (row.seller_id !== req.user.id && req.user.role !== 'admin') return forbidden(res);
  db.prepare("UPDATE listings SET status = 'deleted', updated_at = datetime('now') WHERE id = ?").run(id);
  res.json({ ok: true });
});

router.patch('/:id/status', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body || {};
  if (!['active', 'reserved', 'sold', 'deleted'].includes(status)) return badRequest(res, 'invalid status');
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!row) return notFound(res);
  if (row.seller_id !== req.user.id && req.user.role !== 'admin') return forbidden(res);
  db.prepare("UPDATE listings SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
  res.json({ ok: true, status });
});

router.post('/:id/save', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const row = db.prepare('SELECT id FROM listings WHERE id = ?').get(id);
  if (!row) return notFound(res);
  try {
    db.prepare('INSERT INTO saved_listings (user_id, listing_id) VALUES (?, ?)').run(req.user.id, id);
  } catch {}
  res.json({ saved: true });
});

router.delete('/:id/save', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  db.prepare('DELETE FROM saved_listings WHERE user_id = ? AND listing_id = ?').run(req.user.id, id);
  res.json({ saved: false });
});

router.get('/me/saved', authRequired, (req, res) => {
  const rows = db.prepare(`
    SELECT l.* FROM listings l
    INNER JOIN saved_listings s ON s.listing_id = l.id
    WHERE s.user_id = ? AND l.status != 'deleted'
    ORDER BY s.created_at DESC
  `).all(req.user.id);
  res.json({ listings: attachExtras(rows) });
});

router.post('/:id/boost', authRequired, (req, res) => {
  const id = parseInt(req.params.id);
  const { type = 'boost', days = 7 } = req.body || {};
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!row) return notFound(res);
  if (row.seller_id !== req.user.id) return forbidden(res);
  const ends = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO boosts (listing_id, user_id, type, ends_at) VALUES (?, ?, ?, ?)').run(id, req.user.id, type, ends);
  if (type === 'featured') {
    db.prepare('UPDATE listings SET is_featured = 1, is_boosted = 1, boosted_until = ? WHERE id = ?').run(ends, id);
  } else {
    db.prepare('UPDATE listings SET is_boosted = 1, boosted_until = ? WHERE id = ?').run(ends, id);
  }
  res.json({ ok: true, ends_at: ends });
});

export default router;
