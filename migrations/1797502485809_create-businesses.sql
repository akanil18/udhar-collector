-- Up Migration
CREATE TABLE businesses (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id   uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name       text        NOT NULL CHECK (length(btrim(name)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- One shop per owner for now.
CREATE UNIQUE INDEX businesses_owner_id_key ON businesses (owner_id);

-- Down Migration
DROP TABLE businesses;
