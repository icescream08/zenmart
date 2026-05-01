# 🛍️ ZenMart — Carousell-style Marketplace MVP

A modern, mobile-first online marketplace where users can buy and sell through listings, search, offers, chat, reviews, and an admin panel.

**Stack:** React + Vite + Tailwind · Node.js + Express · SQLite · JWT · Local file uploads.

---

## 📁 Project structure

```
ZenMart/
├── backend/
│   ├── server.js                  Express entry point
│   ├── package.json
│   ├── .env                       Local config (created from .env.example)
│   ├── .env.example
│   ├── uploads/                   User-uploaded images (created at runtime)
│   ├── zenmart.db                 SQLite DB (created at runtime)
│   └── src/
│       ├── db.js                  better-sqlite3 connection
│       ├── migrations.js          Schema creator (run once)
│       ├── seed.js                Seed admin + sample data
│       ├── middleware/
│       │   ├── auth.js            JWT auth, admin guard
│       │   └── upload.js          Multer image uploads
│       ├── utils/helpers.js
│       └── routes/
│           ├── auth.js            register / login / me / settings
│           ├── listings.js        CRUD, status, save, boost
│           ├── categories.js
│           ├── uploads.js
│           ├── chats.js           threads + messages
│           ├── offers.js          buyer offers + seller actions
│           ├── transactions.js    purchase + status workflow
│           ├── reviews.js
│           ├── notifications.js
│           ├── reports.js
│           ├── users.js           public profile & reviews
│           └── admin.js           analytics, users, listings, reports
└── frontend/
    ├── package.json
    ├── vite.config.js             Proxies /api to backend on :4000
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx                Routes
        ├── index.css              Tailwind + components
        ├── api/client.js          fetch wrapper, attaches JWT
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Layout.jsx         Header + sticky bottom nav
        │   ├── ProductCard.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── Landing.jsx
            ├── Marketplace.jsx
            ├── Search.jsx
            ├── CategoryPage.jsx
            ├── Product.jsx
            ├── SellerProfile.jsx
            ├── Login.jsx · Register.jsx
            ├── Dashboard.jsx
            ├── MyListings.jsx · CreateListing.jsx · EditListing.jsx
            ├── Saved.jsx
            ├── ChatInbox.jsx · ChatThread.jsx
            ├── Offers.jsx · Transactions.jsx · TransactionDetail.jsx
            ├── Reviews.jsx · Notifications.jsx · Settings.jsx
            ├── NotFound.jsx
            └── admin/
                ├── AdminNav.jsx
                ├── Dashboard.jsx · Users.jsx · Listings.jsx
                └── Categories.jsx · Reports.jsx
```

---

## 🚀 Quick start (Windows / macOS / Linux)

> Requires **Node.js 18+** and **npm**.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env          # Windows: copy .env.example .env
npm run setup                 # creates DB schema + seeds admin + sample data
npm run dev                   # http://localhost:4000
```

### 2. Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

Open **http://localhost:5173** in your browser. ✨

---

## 🔐 Test accounts

| Role  | Email                  | Password   |
|-------|------------------------|------------|
| Admin | admin@arkmarket.com    | Admin123!  |
| User  | sarah@demo.com         | Demo123!   |
| User  | mike@demo.com          | Demo123!   |
| User  | aisha@demo.com         | Demo123!   |
| User  | david@demo.com         | Demo123!   |

> The admin dashboard is available at `/admin` after logging in as admin.

---

## ⚙️ Environment variables

`backend/.env`:

```env
PORT=4000
JWT_SECRET=replace-this-with-a-long-random-string
JWT_EXPIRES_IN=7d
DB_PATH=./zenmart.db
UPLOAD_DIR=./uploads
PUBLIC_BASE_URL=http://localhost:4000
CORS_ORIGIN=http://localhost:5173
```

The frontend uses Vite's dev proxy, so no `.env` is required during development.

---

## 🗃️ Database

SQLite (`zenmart.db`) is created automatically when you run `npm run migrate`.

**Tables:** `users`, `categories`, `listings`, `listing_images`, `saved_listings`, `chats`, `messages`, `offers`, `transactions`, `reviews`, `notifications`, `reports`, `boosts`.

**Reset DB:**
```bash
cd backend
rm zenmart.db zenmart.db-journal       # Windows: del zenmart.db
npm run setup
```

---

## 🌐 API surface

> All `POST/PUT/PATCH/DELETE` (except `/auth/register` and `/auth/login`) require `Authorization: Bearer <jwt>`.

**Auth**
- `POST /api/auth/register` — `{ name, email, password, location? }`
- `POST /api/auth/login` — `{ email, password }`
- `GET  /api/auth/me`
- `PUT  /api/auth/me`
- `PUT  /api/auth/me/password`

**Listings**
- `GET  /api/listings?q&category&category_id&condition&min_price&max_price&location&seller_id&sort=newest|price_asc|price_desc|popular&featured=1&status&page&limit`
- `GET  /api/listings/:id`
- `POST /api/listings`
- `PUT  /api/listings/:id`
- `DELETE /api/listings/:id`
- `PATCH /api/listings/:id/status` — `{ status: active|reserved|sold|deleted }`
- `POST /api/listings/:id/save` · `DELETE /api/listings/:id/save`
- `GET  /api/listings/me/saved`
- `POST /api/listings/:id/boost` — `{ type: boost|featured, days }`

**Categories**
- `GET    /api/categories`
- `POST   /api/categories` · `PUT /api/categories/:id` · `DELETE /api/categories/:id` *(admin)*

**Uploads** *(multipart/form-data, JWT required)*
- `POST /api/uploads` — field `files` (up to 8)
- `POST /api/uploads/single` — field `file`

**Chats**
- `GET  /api/chats`
- `GET  /api/chats/:id`
- `POST /api/chats` — `{ listing_id, message? }`
- `POST /api/chats/:id/messages`
- `GET  /api/chats/unread/count`

**Offers**
- `GET   /api/offers?role=buyer|seller|all`
- `POST  /api/offers` — `{ listing_id, amount }`
- `PATCH /api/offers/:id/accept`
- `PATCH /api/offers/:id/reject`
- `PATCH /api/offers/:id/counter` — `{ counter_amount }`
- `PATCH /api/offers/:id/cancel`

**Transactions**
- `GET   /api/transactions`
- `GET   /api/transactions/:id`
- `POST  /api/transactions` — `{ listing_id, payment_method?, delivery_method?, offer_id? }`
- `PATCH /api/transactions/:id/status` — `{ status, payment_method?, delivery_method? }`

**Reviews**
- `POST  /api/reviews` — `{ transaction_id, rating, comment? }`
- `GET   /api/users/:id/reviews`

**Notifications**
- `GET   /api/notifications`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`

**Reports**
- `POST  /api/reports` — `{ listing_id?, reported_user_id?, reason, details? }`
- `GET   /api/admin/reports?status=`
- `PATCH /api/admin/reports/:id/resolve`

**Admin**
- `GET   /api/admin/analytics`
- `GET   /api/admin/users` · `PATCH /api/admin/users/:id/ban` · `PATCH /api/admin/users/:id/premium`
- `GET   /api/admin/listings` · `DELETE /api/admin/listings/:id`

**Public users**
- `GET /api/users/:id`
- `GET /api/users/:id/reviews`

---

## 📖 Short user manual

### As a buyer
1. **Browse** — visit `/marketplace`, filter by category / price / condition, or use the search bar.
2. **View product** — click any card. See photos, description, seller profile.
3. **Save** — tap ♡ on a product to save it for later (`/saved`).
4. **Chat** — click "💬 Chat with seller" to ask questions.
5. **Make offer** — click "💰 Make offer", enter your price.
6. **Buy** — click "🛒 Buy now" (creates a transaction).
7. **Complete** — meet up / pay / receive item, then mark transaction completed.
8. **Review** — leave a 1–5 star review for the seller.

### As a seller
1. **Sell** — click `+ Sell` (top right or bottom-nav 🟢 button).
2. **Upload** photos, set price, condition, category, location, description.
3. **Manage listings** — `/my-listings` lets you edit, mark reserved/sold, delete.
4. **Boost** — on the product page, click "🚀 Boost listing" to make it stand out (7-day boost).
5. **Respond** — handle incoming chats, offers, and transactions from your dashboard.
6. **Get paid** — payment is manual (Cash on Delivery / Meet-up / Bank Transfer / Manual).

### As admin
- Login at `/login` with the admin credentials, then visit `/admin`.
- Use the admin nav to manage users (ban/unban, mark premium), listings, categories, and reports.

### Mobile UX
- Sticky bottom navigation with **Home / Search / Sell / Chats / Profile**.
- The center "Sell" button is a floating action button.
- Cards are responsive in a 2/3/4-column grid.

---

## 🔒 Security

- Passwords hashed with **bcrypt (cost 10)**.
- JWT auth via `Authorization: Bearer <token>`; tokens issued at login/register.
- **Role-based access:** `user` vs `admin`. Admin-only routes protected by middleware.
- Listings: only the **seller or admin** can edit/delete/change status.
- Chats: only the **buyer or seller** of a chat can read/send.
- Transactions: only **participants or admin** can view/update.
- Banned users cannot authenticate.
- File uploads limited to images (jpeg/png/webp/gif), 5MB max.

---

## 🧱 MVP rules respected

- ✅ SQLite (better-sqlite3)
- ✅ Local image upload storage (`/uploads`)
- ✅ No real payment gateway — manual flows only
- ✅ Chat polls every 5s; structured for easy WebSocket upgrade later
- ✅ Seed data + admin account
- ✅ Boosted listings rank above non-boosted on home & search

---

## 🛣️ Roadmap (future work)

- Replace polling with **WebSocket / SSE** for live chat.
- Real payment integration (Stripe / PayPal / local rails).
- Push notifications and email digests.
- Image moderation / automatic NSFW filtering.
- Postgres migration for production.

---

## 📜 Scripts cheat sheet

**backend/**
- `npm run dev` — start with nodemon
- `npm start` — production start
- `npm run migrate` — apply schema
- `npm run seed` — insert admin + samples
- `npm run setup` — migrate + seed (one-shot)

**frontend/**
- `npm run dev` — Vite dev server (proxies `/api` and `/uploads`)
- `npm run build` — production build to `dist/`
- `npm run preview` — preview production build

---

Built as a learning-grade MVP — clean, mobile-first, ready to extend. Happy hacking! 🌱
