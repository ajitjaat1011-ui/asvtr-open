CREATE TABLE IF NOT EXISTS login_attempts(ip TEXT, email TEXT, ok INTEGER, ts INTEGER);
CREATE INDEX IF NOT EXISTS idx_la_lookup ON login_attempts(email, ts);
CREATE INDEX IF NOT EXISTS idx_la_ip ON login_attempts(ip, ts);
CREATE TABLE IF NOT EXISTS password_resets(token_hash TEXT PRIMARY KEY, user_id TEXT, expires_at INTEGER, used_at INTEGER);
CREATE TABLE IF NOT EXISTS email_codes(token_hash TEXT PRIMARY KEY, user_id TEXT, purpose TEXT, expires_at INTEGER, used_at INTEGER);
CREATE INDEX IF NOT EXISTS idx_ec_user ON email_codes(user_id);
