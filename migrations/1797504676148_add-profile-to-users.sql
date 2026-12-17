-- Up Migration
-- Existing accounts get empty values; new accounts are validated by the app.
ALTER TABLE users
  ADD COLUMN first_name text NOT NULL DEFAULT '',
  ADD COLUMN last_name  text NOT NULL DEFAULT '',
  ADD COLUMN mobile     text NOT NULL DEFAULT '';

ALTER TABLE users
  ALTER COLUMN first_name DROP DEFAULT,
  ALTER COLUMN last_name  DROP DEFAULT,
  ALTER COLUMN mobile     DROP DEFAULT;

-- Down Migration
ALTER TABLE users
  DROP COLUMN first_name,
  DROP COLUMN last_name,
  DROP COLUMN mobile;
