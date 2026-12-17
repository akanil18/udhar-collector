-- Up Migration
CREATE TABLE customers (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid        NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  name        text        NOT NULL CHECK (length(btrim(name)) > 0),
  mobile      text        NOT NULL CHECK (mobile ~ '^[6-9][0-9]{9}$'),
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT customers_business_mobile_key UNIQUE (business_id, mobile)
);

CREATE INDEX customers_business_name_idx ON customers (business_id, lower(name));

GRANT SELECT, INSERT, UPDATE ON customers TO app_user;

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY customers_same_business ON customers
  USING (business_id = nullif(current_setting('app.business_id', true), '')::uuid)
  WITH CHECK (business_id = nullif(current_setting('app.business_id', true), '')::uuid);

-- Down Migration
DROP TABLE customers;
