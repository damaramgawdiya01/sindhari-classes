# SINDHARI CLASSES

A full-stack learning platform for School (Class 1–12) and Competitive exams
(SSC, Railway, Bank) — Notes, Books, Quiz, Mock Tests, PYQs, Current Affairs,
Videos, Articles and Downloads, backed by a real PostgreSQL database (via
Supabase's free tier) with a password-protected Admin Panel to manage
everything.

Stack: **Node.js + Express + PostgreSQL (Supabase)** serving a plain
**HTML/CSS/JS** frontend from the same app — one deployment, no separate
frontend hosting needed.

---

## 1. Create your free Supabase database

1. Go to [supabase.com](https://supabase.com) and sign up (free).
2. **New Project** → give it a name and a database password (save this
   password somewhere safe).
3. Wait ~2 minutes for the project to finish setting up.
4. Go to the **SQL Editor** (left sidebar) → **New query**.
5. Open `db/schema.sql` from this project, copy all of it, paste into the
   SQL Editor, and click **Run**. This creates all the tables.
6. Do the same with `db/seed.sql` — paste and **Run**. This adds the
   sample notes, books, quizzes, etc.
7. Go to **Project Settings → Database → Connection string** → copy the
   **URI** (choose "Connection pooling" mode if available — it's more
   reliable for hosted apps). It looks like:
   ```
   postgresql://postgres.xxxxxxxx:[YOUR-PASSWORD]@aws-0-xx.pooler.supabase.com:6543/postgres
   ```
   Replace `[YOUR-PASSWORD]` with the database password from step 2.

---

## 2. Local Setup (to test before deploying)

### Requirements
- Node.js 18+

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# then paste your Supabase connection string into DATABASE_URL,
# and set your own ADMIN_PASSWORD and ADMIN_PATH

# 3. Start the server
npm start
```

Open **http://localhost:3000** — the whole site (frontend + API) is served
from this one URL. The admin panel is at a secret URL you choose yourself
via `ADMIN_PATH` in `.env` (see Section 5) — it is never linked from the
public site and guessing `/admin.html` just shows the homepage.

---

## 3. Going Public (Free Hosting)

Your database is already live on Supabase from Section 1. Now you just
need somewhere to run the Node.js app itself. Render's free tier works well:

1. Push this project to a GitHub repository (make sure `.env` is NOT
   included — `.gitignore` already excludes it).
2. Go to [render.com](https://render.com) → New → Web Service.
3. Connect your GitHub repo.
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables:
   - `DATABASE_URL` → your Supabase connection string from Section 1
   - `ADMIN_PASSWORD` → set this to your own secret password
   - `ADMIN_PATH` → set this to your own secret URL slug
   - `PORT` → Render sets this automatically, you can leave it unset
6. Click **Create Web Service**. Render will build and deploy — you'll get
   a public URL like `https://sindhari-classes.onrender.com`.

That URL is your live, public website — share it with anyone.

### Alternative: Railway
Railway can host the Node app the same way (New Project → Deploy from
GitHub repo → add the same environment variables). Either works fine.

---

## 3. Project Structure

```
sindhari-classes/
├── server.js              # Express server + all API routes
├── package.json
├── .env.example            # Copy to .env and fill in DB credentials
├── db/
│   ├── schema.sql          # Run first — creates tables
│   └── seed.sql            # Run second — sample content
├── public/                  # Everything here is served to all visitors
│   ├── css/style.css
│   ├── js/
│   │   ├── api.js               # Frontend → backend API client
│   │   ├── main.js               # Shared header/footer/search
│   │   └── quiz.js                # Quiz-taking engine
│   └── index.html, notes.html, books.html, quiz.html,
│       mock-test.html, pyq.html, current-affairs.html,
│       videos.html, articles.html, downloads.html,
│       dashboard.html, reader.html
└── private/
    ├── admin.html           # Admin panel — only reachable via ADMIN_PATH
    └── (admin.js logic is loaded from public/js/admin.js)
```

---

## 4. What's Real vs Demo

**Real (backed by PostgreSQL/Supabase, works for every visitor):**
- Notes, Books, Quiz, Mock Tests, PYQ, Current Affairs, Videos, Articles,
  Downloads — all stored in and served from Supabase.
- Admin Panel add/delete — password-protected, changes are visible to
  everyone immediately.
- Universal search — queries the database directly.
- Quiz engine — timer, negative marking, explanations, scoring.

**Still demo-level (no backend yet):**
- Admin auth is a single shared password (set via `ADMIN_PASSWORD` in
  `.env`) — good for one owner, not built for multiple admin accounts.
- PDF reader and video player are placeholders (no real file storage yet).
- Bookmarks and reading progress are saved in the browser (localStorage),
  not tied to a real user account.

---

## 5. Admin Access

The admin panel is **not** at a guessable URL like `/admin.html` — visiting
that (or any other unknown URL) just shows the normal homepage, so no one
can tell an admin area even exists.

Instead, it lives at a secret path you set yourself:

```
ADMIN_PATH=manage-sc-2026   # in your .env
```

Your admin panel is then at: `http://yoursite.com/manage-sc-2026`
(or whatever you set `ADMIN_PATH` to). Only people who know this exact
URL — and then also the `ADMIN_PASSWORD` to log in — can reach it.

**Before deploying publicly:**
- Change `ADMIN_PASSWORD` to something only you know.
- Change `ADMIN_PATH` to your own secret slug (not the default).
- Never commit your real `.env` file (the `.gitignore` already excludes it).
- Don't share the `ADMIN_PATH` value with anyone except yourself.
