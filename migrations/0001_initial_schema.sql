-- RCMU Cloudflare D1 initial schema
-- Keep Firestore document IDs as primary keys so migrated records retain stable IDs.
-- Images belong in Cloudflare R2; never store image binaries/base64 in D1.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  name TEXT,
  role TEXT NOT NULL DEFAULT 'Member',
  grade TEXT,
  index_no TEXT,
  order_index INTEGER,
  data_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT,
  updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_members_grade_order ON members (grade, order_index, name);
CREATE INDEX IF NOT EXISTS idx_members_name ON members (name);

CREATE TABLE IF NOT EXISTS news (
  id TEXT PRIMARY KEY,
  headline TEXT NOT NULL,
  publish_date TEXT,
  link TEXT,
  description TEXT,
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0, 1)),
  image_key TEXT,
  legacy_image_url TEXT,
  data_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT,
  updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_news_published_date ON news (published, publish_date DESC);

-- Passwords are stored only as salted password hashes (never plaintext).
-- Provision the first administrator through a one-time bootstrap flow.
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_iterations INTEGER NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  admin_user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expiry ON admin_sessions (expires_at);

CREATE TABLE IF NOT EXISTS migration_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL,
  record_type TEXT NOT NULL,
  record_count INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT NOT NULL,
  notes TEXT
);
