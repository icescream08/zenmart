import bcrypt from 'bcryptjs';
import db from './db.js';

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', icon: '📱' },
  { name: 'Fashion', slug: 'fashion', icon: '👗' },
  { name: 'Home & Living', slug: 'home-living', icon: '🛋️' },
  { name: 'Health & Beauty', slug: 'health-beauty', icon: '💄' },
  { name: 'Vehicles', slug: 'vehicles', icon: '🚗' },
  { name: 'Property', slug: 'property', icon: '🏠' },
  { name: 'Services', slug: 'services', icon: '🛠️' },
  { name: 'Hobbies', slug: 'hobbies', icon: '🎨' },
  { name: 'Baby & Kids', slug: 'baby-kids', icon: '🧸' },
  { name: 'Others', slug: 'others', icon: '📦' },
];

async function seed() {
  // Categories
  const insertCat = db.prepare('INSERT OR IGNORE INTO categories (name, slug, icon) VALUES (?, ?, ?)');
  for (const c of CATEGORIES) insertCat.run(c.name, c.slug, c.icon);

  // Admin
  const adminEmail = 'admin@arkmarket.com';
  const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash('Admin123!', 10);
    db.prepare(`INSERT INTO users (name, email, password_hash, role, location, bio)
      VALUES (?, ?, ?, 'admin', ?, ?)`)
      .run('Admin', adminEmail, adminHash, 'HQ', 'ZenMart administrator');
    console.log('Created admin:', adminEmail, '/ Admin123!');
  }

  // Sample users
  const sampleUsers = [
    { name: 'Sarah Chen', email: 'sarah@demo.com', password: 'Demo123!', location: 'Singapore', bio: 'Selling pre-loved fashion & gadgets ✨' },
    { name: 'Mike Tan', email: 'mike@demo.com', password: 'Demo123!', location: 'Kuala Lumpur', bio: 'Tech enthusiast and casual seller' },
    { name: 'Aisha Rahman', email: 'aisha@demo.com', password: 'Demo123!', location: 'Jakarta', bio: 'Home decor & beauty finds' },
    { name: 'David Lim', email: 'david@demo.com', password: 'Demo123!', location: 'Singapore', bio: 'Vintage hobbyist' },
  ];
  const userIds = {};
  for (const u of sampleUsers) {
    let row = db.prepare('SELECT id FROM users WHERE email = ?').get(u.email);
    if (!row) {
      const hash = await bcrypt.hash(u.password, 10);
      const info = db.prepare(`INSERT INTO users (name, email, password_hash, role, location, bio, rating_average)
        VALUES (?, ?, ?, 'user', ?, ?, ?)`)
        .run(u.name, u.email, hash, u.location, u.bio, 4.5 + Math.random() * 0.5);
      row = { id: info.lastInsertRowid };
    }
    userIds[u.email] = row.id;
  }

  const cats = db.prepare('SELECT * FROM categories').all();
  const catBySlug = Object.fromEntries(cats.map(c => [c.slug, c.id]));

  // Sample listings (use placeholder images via picsum.photos)
  const existingListings = db.prepare('SELECT COUNT(*) AS c FROM listings').get().c;
  if (existingListings === 0) {
    const samples = [
      { seller: 'sarah@demo.com', title: 'iPhone 14 Pro 256GB', desc: 'Like new, complete box. Used for 3 months.', price: 899, category: 'electronics', condition: 'like_new', loc: 'Singapore', featured: true },
      { seller: 'mike@demo.com', title: 'Sony WH-1000XM5 Headphones', desc: 'Industry-leading noise cancelling. Bought last month.', price: 320, category: 'electronics', condition: 'like_new', loc: 'Kuala Lumpur', boosted: true },
      { seller: 'sarah@demo.com', title: 'Zara Wool Coat (Size M)', desc: 'Worn twice, perfect condition. Camel color.', price: 65, category: 'fashion', condition: 'like_new', loc: 'Singapore' },
      { seller: 'aisha@demo.com', title: 'IKEA Linnmon Desk', desc: 'White, 120x60cm. Great for home office.', price: 35, category: 'home-living', condition: 'used', loc: 'Jakarta' },
      { seller: 'aisha@demo.com', title: 'Dyson Airwrap Multi-styler', desc: 'Complete with 5 attachments. Light use.', price: 380, category: 'health-beauty', condition: 'like_new', loc: 'Jakarta', featured: true },
      { seller: 'david@demo.com', title: 'Yamaha YBR125 Motorcycle', desc: '2019, low mileage, recently serviced.', price: 1800, category: 'vehicles', condition: 'used', loc: 'Singapore' },
      { seller: 'mike@demo.com', title: 'Nintendo Switch OLED', desc: 'White, with 2 games. Great condition.', price: 240, category: 'electronics', condition: 'used', loc: 'Kuala Lumpur' },
      { seller: 'sarah@demo.com', title: 'Vintage Leather Handbag', desc: 'Genuine leather, brown. Some wear but lots of life left.', price: 45, category: 'fashion', condition: 'used', loc: 'Singapore' },
      { seller: 'aisha@demo.com', title: 'Mid-century Bedside Table', desc: 'Solid teak. 50x40cm.', price: 55, category: 'home-living', condition: 'used', loc: 'Jakarta' },
      { seller: 'david@demo.com', title: 'Retro Vinyl Record Player', desc: 'Refurbished, sounds amazing.', price: 120, category: 'hobbies', condition: 'used', loc: 'Singapore' },
      { seller: 'sarah@demo.com', title: 'MacBook Air M2 13-inch', desc: '256GB, Space Gray. AppleCare+ until 2026.', price: 950, category: 'electronics', condition: 'like_new', loc: 'Singapore', boosted: true },
      { seller: 'aisha@demo.com', title: 'Baby Stroller (Lightweight)', desc: 'Folds compactly. Good for travel.', price: 80, category: 'baby-kids', condition: 'used', loc: 'Jakarta' },
    ];
    const insertListing = db.prepare(`
      INSERT INTO listings (seller_id, title, description, price, category_id, condition, location, status, is_featured, is_boosted)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
    `);
    const insertImg = db.prepare('INSERT INTO listing_images (listing_id, url, position) VALUES (?, ?, ?)');
    samples.forEach((s, idx) => {
      const info = insertListing.run(
        userIds[s.seller], s.title, s.desc, s.price, catBySlug[s.category], s.condition, s.loc,
        s.featured ? 1 : 0, s.boosted ? 1 : 0
      );
      // Use picsum with seed for stable images
      for (let i = 0; i < 3; i++) {
        insertImg.run(info.lastInsertRowid, `https://picsum.photos/seed/zenmart-${idx}-${i}/600/600`, i);
      }
    });
    console.log(`Created ${samples.length} sample listings`);
  }

  console.log('Seed complete.');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
