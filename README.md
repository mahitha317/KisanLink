# KisanLink

A marketplace connecting farmers directly with buyers. Farmers list produce; buyers browse, contact farmers, and place orders.

This project has two parts:

- **`frontend/`** — React 19 + Vite + TypeScript + Tailwind + shadcn/ui
- **`backend/`** — Node.js + Express + TypeScript + SQLite (via `better-sqlite3`), with JWT auth

The frontend used to fake all of this with `localStorage`. It now talks to a real backend.

## Quick start

### 1. Backend

```bash
cd backend
npm install
npm run seed   # loads 6 sample products into the database
npm run dev    # starts the API on http://localhost:4000
```

This creates a `kisanlink.db` SQLite file in the `backend/` folder — no external database needed.

Environment variables (in `backend/.env`, already included with dev defaults):

```
JWT_SECRET="change-this-secret-in-production-please"
PORT=4000
DATABASE_PATH="./kisanlink.db"
```

**Change `JWT_SECRET` before deploying anywhere real.**

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev    # starts the app on http://localhost:5173 (or similar)
```

By default the frontend calls the backend at `http://localhost:4000/api`. To point it elsewhere (e.g. a deployed backend), create `frontend/.env`:

```
VITE_API_URL=https://your-backend.example.com/api
```

## What the backend provides

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` — JWT-based, passwords hashed with bcrypt. Farmer and buyer are separate account types.
- **Products**: `GET /api/products` (with `search`, `location`, `maxPrice` query params), `GET /api/products/mine` (farmer's own listings), `GET/PUT/DELETE /api/products/:id`, `POST /api/products` (farmer only)
- **Orders**: `POST /api/orders` (buyer only), `GET /api/orders/mine`, `GET /api/orders/received` (farmer only), `PATCH /api/orders/:id/status` (farmer only — accept/reject/complete)
- **Contact requests**: `POST /api/contact`, `GET /api/contact/received` (farmer only)

All write endpoints (except contact) require a `Authorization: Bearer <token>` header from login/register. Farmers can only edit/delete their own products and update the status of orders on their own products.

## Notes

- The `intelligence/` folder is currently just a placeholder from the original repo scaffold — not touched here.
- Product images are just URLs; there's no file upload yet. New listings default to a stock photo unless you extend the backend to accept uploads.
- The included `.env` files have development-only secrets. Regenerate `JWT_SECRET` before deploying.
