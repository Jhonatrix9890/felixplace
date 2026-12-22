ALTER TABLE author_profiles
  ADD COLUMN IF NOT EXISTS public_slug TEXT,
  ADD COLUMN IF NOT EXISTS bio TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

UPDATE author_profiles
SET public_slug = trim(
  BOTH '-' FROM regexp_replace(
    translate(lower(display_name), 'áéíóúüñ', 'aeiouun'),
    '[^a-z0-9]+',
    '-',
    'g'
  )
)
WHERE public_slug IS NULL OR public_slug = '';

CREATE INDEX IF NOT EXISTS author_profiles_public_slug_idx
  ON author_profiles (public_slug);
