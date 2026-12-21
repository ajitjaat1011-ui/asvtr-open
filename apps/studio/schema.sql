-- Empty D1 schema for the community portal. No seed accounts.
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY, handle TEXT NOT NULL UNIQUE, display TEXT NOT NULL,
  email TEXT, phone TEXT, salt TEXT NOT NULL, verifier TEXT NOT NULL,
  rescue TEXT NOT NULL, staff INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts(id), brief TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Draft', note TEXT NOT NULL DEFAULT '',
  archived INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS projects_by_owner ON projects(owner,updated);
CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY, n INTEGER NOT NULL, expires INTEGER NOT NULL);
