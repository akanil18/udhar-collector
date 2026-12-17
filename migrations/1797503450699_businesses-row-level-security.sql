-- Up Migration
-- The app connects as the owner role, then switches to app_user per request.
-- app_user is not the table owner, so row-level security applies to it.
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_user') THEN
    CREATE ROLE app_user NOLOGIN;
  END IF;
END
$$;

GRANT app_user TO CURRENT_USER;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON businesses TO app_user;

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY businesses_owner_only ON businesses
  USING (owner_id = nullif(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (owner_id = nullif(current_setting('app.user_id', true), '')::uuid);

-- Down Migration
DROP POLICY businesses_owner_only ON businesses;
ALTER TABLE businesses DISABLE ROW LEVEL SECURITY;
REVOKE ALL ON businesses FROM app_user;
REVOKE USAGE ON SCHEMA public FROM app_user;
