ALTER TABLE roles
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Digital & Technology';
