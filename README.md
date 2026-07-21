# Today's Special Management System

A full-stack system for managing and displaying a restaurant's daily specials, made up of three applications:

- **`server/`** — Backend REST API (Node.js + Express + MariaDB)
- **`manager-dashboard/`** — Authenticated web app for managers to create, edit, and publish specials (React + Vite)
- **`customer-website/`** — Public, fullscreen digital signage display that continuously rotates through active specials (React + Vite) — designed to run on TVs, kiosks, tablets, or any browser

---

## Prerequisites

Install these before doing anything else:

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org/) | 20+ (built and tested on 24) | Includes npm |
| [MariaDB](https://mariadb.org/) | 10.5+ | Must be installed and running locally (or reachable) before setup |

Verify:
```bash
node -v
npm -v
```

---

## Project Structure

```
today-spl-project/
  server/              Backend REST API
  manager-dashboard/   Manager-facing React app
  customer-website/    Public digital signage React app
  database/            schema.sql + seed.mjs
```

---

## 1. Database Setup

Create a database in your MariaDB instance (any name, matched to `DB_NAME` in step 2):

```sql
CREATE DATABASE today_special_db;
```

You don't need to create tables manually — `database/schema.sql` does that in step 3.

---

## 2. Backend Setup (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and fill in real values:

| Variable | Purpose |
|---|---|
| `PORT` | Port the API listens on (default `5000`) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Your MariaDB connection details |
| `JWT_SECRET` | A long random string — used to sign manager login tokens |
| `JWT_EXPIRES_IN` | Login session length, e.g. `8h` |
| `UPLOAD_DIR` | Folder for uploaded special photos/videos (default `uploads`) |
| `MAX_UPLOAD_SIZE_MB` | Max upload size per file (default `10`) |
| `MANAGER_DASHBOARD_ORIGIN`, `CUSTOMER_WEBSITE_ORIGIN` | Frontend URLs, for CORS |
| `SEED_MANAGER_NAME`, `SEED_MANAGER_EMAIL`, `SEED_MANAGER_PASSWORD` | Only used once, by the seed script below — the first manager login this creates |

### Apply the database schema

Run this from the **project root** (not from inside `server/`), so the relative path to `database/schema.sql` resolves correctly:

```bash
cd today-spl-project
mysql -u <your_db_user> -p <your_db_name> < database/schema.sql
```

If you don't have the `mysql` CLI installed (common on Windows unless you added it to PATH during MariaDB setup), either use a GUI client (HeidiSQL, DBeaver, etc.) to run `database/schema.sql`, or apply it with Node using the driver already installed in `server/`:

```bash
cd server
node -e "
require('dotenv').config();
const fs = require('fs');
const mariadb = require('mariadb');
(async () => {
  const conn = await mariadb.createConnection({
    host: process.env.DB_HOST, port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME, user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, multipleStatements: true,
  });
  await conn.query(fs.readFileSync('../database/schema.sql', 'utf-8'));
  console.log('Schema applied.');
  await conn.end();
})();
"
```

### Create the first manager account

Also run from the **project root**:

```bash
node database/seed.mjs
```

This reads `SEED_MANAGER_NAME` / `SEED_MANAGER_EMAIL` / `SEED_MANAGER_PASSWORD` from `server/.env`, hashes the password, and inserts the manager. Safe to re-run — it skips creating a duplicate if that email already exists.

### Start the backend

```bash
cd server
npm run dev     # auto-restarts on file changes (nodemon)
# or
npm start       # plain node, for production
```

You should see:
```
Database connection established.
Server listening on port 5000 (development).
```

---

## 3. Manager Dashboard Setup (`manager-dashboard/`)

```bash
cd manager-dashboard
npm install
cp .env.example .env
```

`manager-dashboard/.env` just needs:
```
VITE_API_BASE_URL=http://localhost:5000/api
```
(Point this at wherever the backend actually runs, if not localhost.)

Run it:
```bash
npm run dev
```

Opens at **http://localhost:5173**. Log in with the manager email/password you set in `SEED_MANAGER_EMAIL` / `SEED_MANAGER_PASSWORD`.

---

## 4. Customer Website Setup (`customer-website/`)

```bash
cd customer-website
npm install
cp .env.example .env
```

Same variable as the dashboard:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

Run it:
```bash
npm run dev
```

Opens at **http://localhost:5174** — no login, this is the public digital signage display. It fetches only *active* specials and cycles through them fullscreen, forever, refreshing the playlist from the server every 5 minutes.

There's no separate media configuration for this app — each special's own uploaded photo/video (added via the Manager Dashboard) is what fills the screen when that special is showing. `customer-website/public/videos/hero-1.mp4` is a leftover sample file from an earlier design iteration and isn't referenced by any code.

---

## Running All Three Together

Three separate terminals, one per app:

```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd manager-dashboard && npm run dev

# Terminal 3
cd customer-website && npm run dev
```

| App | URL |
|---|---|
| Backend API | http://localhost:5000 |
| Manager Dashboard | http://localhost:5173 |
| Customer Website (signage) | http://localhost:5174 |

---

## Building for Production

The backend runs directly with `npm start` (no separate build step). The two frontends need a build:

```bash
cd manager-dashboard && npm run build   # outputs to manager-dashboard/dist/
cd customer-website && npm run build    # outputs to customer-website/dist/
```

Each `dist/` folder is static output — serve it with any static file host (nginx, Vercel, Netlify, etc.), as long as `VITE_API_BASE_URL` was set correctly at build time for that environment.

---

## API Overview

All responses use a consistent envelope: `{ success, message, data }` on success, `{ success, message, errors }` on failure.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | — | Manager login, returns a JWT |
| GET | `/api/auth/me` | Required | Current manager's profile |
| GET | `/api/specials` | — | Public list of **active** specials (search/pagination) |
| GET | `/api/specials/:id` | — | Single active special |
| GET | `/api/specials/admin` | Required | Full list, any status (search/filter/pagination) |
| GET | `/api/specials/admin/:id` | Required | Single special, any status |
| POST | `/api/specials` | Required | Create a special (multipart form, optional media file) |
| PUT | `/api/specials/:id` | Required | Update a special's fields (and optionally replace its media) |
| PATCH | `/api/specials/:id/status` | Required | Toggle active/inactive |
| DELETE | `/api/specials/:id` | Required | Delete a special (and its uploaded file, if any) |

Protected routes require `Authorization: Bearer <token>` from the login response.

---

## Troubleshooting

- **Backend exits immediately with a database error** — check `server/.env` DB credentials, and confirm the database from step 1 actually exists and MariaDB is running.
- **`seed.mjs` fails with "Missing SEED_MANAGER_*"** — make sure you filled in those three variables in `server/.env`, not just the DB ones.
- **Frontend shows a network/fetch error** — confirm the backend is actually running and `VITE_API_BASE_URL` in the frontend's `.env` matches it.
- **CORS errors in the browser console** — `MANAGER_DASHBOARD_ORIGIN` / `CUSTOMER_WEBSITE_ORIGIN` in `server/.env` must exactly match the URLs the frontends actually run on.
