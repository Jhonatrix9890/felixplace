ALTER TABLE comments
  ADD COLUMN IF NOT EXISTS identity_user_id TEXT;

CREATE INDEX IF NOT EXISTS comments_identity_recent_idx
  ON comments (identity_user_id, created_at DESC)
  WHERE identity_user_id IS NOT NULL;

ALTER TABLE contact_messages
  ADD COLUMN IF NOT EXISTS identity_user_id TEXT;
