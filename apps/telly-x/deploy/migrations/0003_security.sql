ALTER TABLE sessions ADD COLUMN expires_at INTEGER;
ALTER TABLE sessions ADD COLUMN last_seen INTEGER;
ALTER TABLE users ADD COLUMN terms_version INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN terms_at INTEGER;
CREATE TABLE IF NOT EXISTS login_attempts(ip TEXT, email TEXT, ok INTEGER, ts INTEGER);
CREATE INDEX IF NOT EXISTS idx_la_lookup ON login_attempts(email, ts);
CREATE INDEX IF NOT EXISTS idx_la_ip ON login_attempts(ip, ts);
CREATE TABLE IF NOT EXISTS password_resets(token_hash TEXT PRIMARY KEY, user_id TEXT, expires_at INTEGER, used_at INTEGER);
