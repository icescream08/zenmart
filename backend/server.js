import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';

import authRoutes from './src/routes/auth.js';
import listingRoutes from './src/routes/listings.js';
import categoryRoutes from './src/routes/categories.js';
import uploadRoutes from './src/routes/uploads.js';
import chatRoutes from './src/routes/chats.js';
import offerRoutes from './src/routes/offers.js';
import transactionRoutes from './src/routes/transactions.js';
import reviewRoutes from './src/routes/reviews.js';
import notificationRoutes from './src/routes/notifications.js';
import reportRoutes from './src/routes/reports.js';
import adminRoutes from './src/routes/admin.js';
import userRoutes from './src/routes/users.js';

const app = express();

app.use(cors({
  origin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.resolve(process.env.UPLOAD_DIR || './uploads')));

app.get('/api/health', (req, res) => res.json({ ok: true, name: 'ZenMart API' }));

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`ZenMart API running on http://localhost:${PORT}`);
});
