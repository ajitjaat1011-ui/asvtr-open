-- 0004: password reset + email verification codes
ALTER TABLE users ADD COLUMN email_verified INTEGER DEFAULT 0;
CREATE TABLE IF NOT EXISTS email_codes(
  code_hash  TEXT PRIMARY KEY,
  uid        TEXT,
  kind       TEXT,            -- 'reset' | 'verify'
  email      TEXT,
  expires_at INTEGER,
  used_at    INTEGER,
  attempts   INTEGER DEFAULT 0,
  created_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_ec_lookup ON email_codes(email, kind, created_at);
