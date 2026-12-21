> **No longer used.** The API now lives in the Next.js application (`app/api/`, `lib/server/`).
> This Python version is kept for reference and can be deleted.

# AgadirToursHub API (FastAPI)

The admin backend: excursions, activities, photos, transfer prices,
reservations and contact messages, stored in the Hostinger MySQL database.

```
Website (Next.js)  ──/api/... and /uploads/... (rewrite)──▶  FastAPI  ──▶  Hostinger MySQL
  /admin  (dashboard)                                          │
  booking + contact forms                                       └─▶ /api/revalidate on the site after each edit
```

## 1. Database (once)

In phpMyAdmin, import in this order (01 and 02 are already done):

1. `database/01_schema.sql` (tables; **drops everything**, never re-run in production)
2. `database/02_seed.sql` (starting content)
3. `database/03_bookings_round_trip.sql` (**new**: round-trip columns for transfer bookings)

## 2. Run locally against Hostinger

1. hPanel → Websites → Manage → Databases → **Remote MySQL / Allow IP**: add
   your computer's IP. Note the **MySQL hostname** (e.g. `srv1234.hstgr.io`).
2. Fill `backend/.env` (copy of `.env.example`): `DB_HOST`, `DB_NAME`,
   `DB_USER`, `DB_PASSWORD`, and a new `JWT_SECRET`:
   ```
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```
   `REVALIDATE_SECRET` must be the same value in `backend/.env` and in the
   site's `.env.local`.
3. Install and start (Python 3.12+):
   ```
   cd backend
   python -m venv .venv
   .venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
   pip install -r requirements.txt
   python -m scripts.create_admin owner@example.com   # asks for the password
   uvicorn app.main:app --reload --port 8000
   ```
4. Check: http://localhost:8000/api/health → `{"ok": true, "database": "connected"}`
5. In the site's `.env.local`: `API_URL=http://localhost:8000`, then `npm run dev`
   and open http://localhost:3000/admin.

`create_admin` also resets the password if the email already exists.

## 3. Production

- **API**: any Python host (Render, Railway, Koyeb…). Hostinger shared hosting
  cannot run Python.
  - Root directory: `backend` · Build: `pip install -r requirements.txt`
  - Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
  - Environment: everything from `.env.example`, with `ENVIRONMENT=production`,
    `COOKIE_SECURE=true`, `SITE_URL=https://www.agadirtourshub.com`,
    `STORAGE=cloudinary` (+ the 3 Cloudinary keys: hosts like Render erase
    local files on each deploy).
  - Hostinger remote MySQL: these hosts have changing IPs, so allow "Any IP"
    and use a long random database password.
- **Website**: `API_URL=https://<your-api-host>` and the same `REVALIDATE_SECRET`.
  The browser only talks to the website; the website forwards `/api/...`.

## Routes

Public (no login): `GET /api/public/catalog`, `POST /api/public/bookings`,
`POST /api/public/messages`, `GET /api/health`.

Admin (cookie session + `X-Requested-With: agadirtourshub-admin` on writes):
`/api/admin/auth/*`, `/dashboard`, `/bookings` (+ `export.csv`), `/messages`,
`/experiences` (+ photos), `/photos/{id}`, `/transfers`.
Full list with forms: http://localhost:8000/docs (development only).

## Security notes

- One admin account, no public sign-up. Passwords hashed with Argon2.
- Session: signed token in an httpOnly, SameSite=Lax cookie, 12 h; changing
  the password signs out every other session.
- 5 wrong passwords in 15 min block that email / IP for 15 min.
- Public forms: honeypot field + 8 requests per hour per IP.
- Uploads: image check, re-encoded to WebP (metadata/GPS removed), 10 MB max.
