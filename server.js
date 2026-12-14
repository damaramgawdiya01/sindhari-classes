/* ============================================================
   SINDHARI CLASSES — Backend Server
   Express + PostgreSQL (Supabase). Serves the API and the
   static frontend from the same app so one deployment does
   everything.
   ============================================================ */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const crypto = require("crypto");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "changeme123";

/* ------------------------------------------------------------
   Simple admin auth — one shared password, session tokens kept
   in memory. Good enough for a single-owner admin panel; swap
   for real user accounts later if multiple admins are needed.
------------------------------------------------------------ */
const adminTokens = new Set();

function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];
  if (token && adminTokens.has(token)) return next();
  res.status(401).json({ error: "Admin login required" });
}

app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Wrong password" });
  }
  const token = crypto.randomBytes(24).toString("hex");
  adminTokens.add(token);
  res.json({ token });
});

app.post("/api/admin/logout", (req, res) => {
  const token = req.headers["x-admin-token"];
  adminTokens.delete(token);
  res.json({ ok: true });
});

const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Supabase requires SSL
});

// Compatibility shim: lets every query below use mysql-style '?'
// placeholders and destructure `[rows]`, while actually running on
// Postgres under the hood (which needs $1,$2,... placeholders).
const pool = {
  async query(sql, params = []) {
    let i = 0;
    const pgSql = sql.replace(/\?/g, () => `$${++i}`);
    const result = await pgPool.query(pgSql, params);
    return [result.rows];
  },
};

/* ------------------------------------------------------------
   Generic entity config: table name, columns to select (with
   aliases matching what the frontend already expects), and
   which fields are accepted on insert.
------------------------------------------------------------ */
const ENTITIES = {
  notes: {
    table: "notes",
    select: 'id, title, subject, exam, type, author, description AS "desc", (source=\'admin\') AS custom',
    insertFields: ["title", "subject", "exam", "type", "author", "description"],
    searchCols: ["title", "subject", "exam"],
    prefix: "N",
  },
  books: {
    table: "books",
    select: 'id, title, author, subject, exam, language AS lang, pages, description AS "desc", (source=\'admin\') AS custom',
    insertFields: ["title", "author", "subject", "exam", "language", "pages", "description"],
    searchCols: ["title", "author", "subject", "exam"],
    prefix: "B",
  },
  quizzes: {
    table: "quizzes",
    select: "id, title, subject, exam, duration, negative_marking AS negative, (source='admin') AS custom",
    insertFields: ["title", "subject", "exam", "duration", "negative_marking"],
    searchCols: ["title", "subject", "exam"],
    prefix: "Q",
  },
  "mock-tests": {
    table: "mock_tests",
    select: "id, title, exam, q_count AS qCount, duration, subjects, (source='admin') AS custom",
    insertFields: ["title", "exam", "q_count", "duration", "subjects"],
    searchCols: ["title", "exam", "subjects"],
    prefix: "M",
  },
  pyq: {
    table: "pyq",
    select: "id, title, exam, year, q_count AS qCount, (source='admin') AS custom",
    insertFields: ["title", "exam", "year", "q_count"],
    searchCols: ["title", "exam"],
    prefix: "P",
  },
  "current-affairs": {
    table: "current_affairs",
    select: "id, title, tag, post_date AS date, (source='admin') AS custom",
    insertFields: ["title", "tag", "post_date"],
    searchCols: ["title", "tag"],
    prefix: "C",
  },
  videos: {
    table: "videos",
    select: "id, title, subject, exam, duration, (source='admin') AS custom",
    insertFields: ["title", "subject", "exam", "duration"],
    searchCols: ["title", "subject", "exam"],
    prefix: "V",
  },
  articles: {
    table: "articles",
    select: 'id, title, author, read_time AS "read", (source=\'admin\') AS custom',
    insertFields: ["title", "author", "read_time"],
    searchCols: ["title", "author"],
    prefix: "A",
  },
  downloads: {
    table: "downloads",
    select: "id, title, file_type AS type, file_size AS size, (source='admin') AS custom",
    insertFields: ["title", "file_type", "file_size"],
    searchCols: ["title"],
    prefix: "D",
  },
};

function makeId(prefix) {
  return prefix + Date.now().toString().slice(-8);
}

// GET /api/:entity  — list all rows
// GET /api/:entity?subject=Physics&exam=Class%2012&q=optics — filtered
Object.entries(ENTITIES).forEach(([key, cfg]) => {
  const base = `/api/${key}`;

  app.get(base, async (req, res) => {
    try {
      const [rows] = await pool.query(`SELECT ${cfg.select} FROM ${cfg.table} ORDER BY created_at DESC`);
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch " + key });
    }
  });

  app.post(base, requireAdmin, async (req, res) => {
    try {
      const id = makeId(cfg.prefix);
      const cols = ["id", ...cfg.insertFields, "source"];
      const placeholders = cols.map(() => "?").join(",");
      const values = [id, ...cfg.insertFields.map((f) => req.body[toCamel(f)] ?? req.body[f] ?? null), "admin"];
      await pool.query(`INSERT INTO ${cfg.table} (${cols.join(",")}) VALUES (${placeholders})`, values);
      res.status(201).json({ id, ...req.body });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to add " + key });
    }
  });

  app.delete(`${base}/:id`, requireAdmin, async (req, res) => {
    try {
      await pool.query(`DELETE FROM ${cfg.table} WHERE id = ? AND source = 'admin'`, [req.params.id]);
      res.json({ deleted: req.params.id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete " + key });
    }
  });
});

function toCamel(snake) {
  return snake.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

/* ------------------------------------------------------------
   Quiz questions
------------------------------------------------------------ */
app.get("/api/quizzes/:id/questions", async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT question AS q, options, correct_index AS "correct", explanation AS exp FROM quiz_questions WHERE quiz_id = ?',
      [req.params.id]
    );
    const parsed = rows.map((r) => ({
      ...r,
      opts: typeof r.options === "string" ? JSON.parse(r.options) : r.options,
    }));
    parsed.forEach((r) => delete r.options);
    res.json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch questions" });
  }
});

app.post("/api/quizzes/:id/questions", requireAdmin, async (req, res) => {
  try {
    const { question, opts, correct, exp } = req.body;
    await pool.query(
      "INSERT INTO quiz_questions (quiz_id, question, options, correct_index, explanation) VALUES (?,?,?,?,?)",
      [req.params.id, question, JSON.stringify(opts), correct, exp || ""]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add question" });
  }
});

// combined question bank — used to build mock tests
app.get("/api/quiz-questions/all", async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT question AS q, options, correct_index AS "correct", explanation AS exp FROM quiz_questions'
    );
    const parsed = rows.map((r) => ({
      ...r,
      opts: typeof r.options === "string" ? JSON.parse(r.options) : r.options,
    }));
    parsed.forEach((r) => delete r.options);
    res.json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch question bank" });
  }
});

/* ------------------------------------------------------------
   Universal search across every table
------------------------------------------------------------ */
app.get("/api/search", async (req, res) => {
  const q = (req.query.q || "").trim();
  if (q.length < 2) return res.json({});
  const like = `%${q}%`;
  const out = {};
  try {
    for (const [key, cfg] of Object.entries(ENTITIES)) {
      const conditions = cfg.searchCols.map((c) => `${c} ILIKE ?`).join(" OR ");
      const [rows] = await pool.query(
        `SELECT ${cfg.select} FROM ${cfg.table} WHERE ${conditions} LIMIT 4`,
        cfg.searchCols.map(() => like)
      );
      if (rows.length) out[key] = rows;
    }
    res.json(out);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Search failed" });
  }
});

/* ------------------------------------------------------------
   Overview stats for admin panel
------------------------------------------------------------ */
app.get("/api/stats", async (req, res) => {
  try {
    const counts = {};
    for (const [key, cfg] of Object.entries(ENTITIES)) {
      const [[row]] = await pool.query(`SELECT COUNT(*)::int AS c FROM ${cfg.table}`);
      counts[key] = row.c;
    }
    res.json(counts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", db: "disconnected", message: err.message });
  }
});

/* ------------------------------------------------------------
   Static frontend — ONLY the public/ folder is served statically.
   The admin panel lives in private/ and is never exposed as a
   guessable filename; it's only reachable via the secret path
   below, which you set with ADMIN_PATH in .env.
------------------------------------------------------------ */
const ADMIN_PATH = process.env.ADMIN_PATH || "manage-sc-2026";

app.get(`/${ADMIN_PATH}`, (req, res) => {
  res.sendFile(path.join(__dirname, "private", "admin.html"));
});

app.use(express.static(path.join(__dirname, "public")));

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  // Anyone guessing /admin.html or any other unknown path just sees
  // the normal homepage — nothing reveals that an admin area exists.
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Sindhari Classes server running on http://localhost:${PORT}`);
  console.log(`Admin panel (keep this private): http://localhost:${PORT}/${ADMIN_PATH}`);
});
