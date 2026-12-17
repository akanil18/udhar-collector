-- Up Migration
CREATE TABLE ledger_columns (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid        NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  name        text        NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 30),
  type        text        NOT NULL CHECK (type IN ('text', 'number', 'date')),
  position    integer     NOT NULL,
  hidden      boolean     NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX ledger_columns_business_name_key
  ON ledger_columns (business_id, lower(name));

-- The type is fixed once created, so stored values always match it.
GRANT SELECT, INSERT ON ledger_columns TO app_user;
GRANT UPDATE (name, position, hidden) ON ledger_columns TO app_user;

ALTER TABLE ledger_columns ENABLE ROW LEVEL SECURITY;

CREATE POLICY ledger_columns_same_business ON ledger_columns
  USING (business_id = nullif(current_setting('app.business_id', true), '')::uuid)
  WITH CHECK (business_id = nullif(current_setting('app.business_id', true), '')::uuid);

-- Down Migration
DROP TABLE ledger_columns;
