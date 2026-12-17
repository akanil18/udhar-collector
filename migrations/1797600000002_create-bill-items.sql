-- Up Migration
CREATE TABLE bill_items (
  id             uuid     PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id    uuid     NOT NULL,
  entry_id       uuid     NOT NULL,
  line           smallint NOT NULL CHECK (line >= 0),
  name           text     NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 60),
  quantity_milli bigint   NOT NULL CHECK (quantity_milli > 0),
  rate_paise     bigint   NOT NULL CHECK (rate_paise >= 0),
  amount_paise   bigint   NOT NULL CHECK (amount_paise >= 0),
  CONSTRAINT bill_items_entry_fkey FOREIGN KEY (business_id, entry_id)
    REFERENCES ledger_entries (business_id, id) ON DELETE CASCADE,
  CONSTRAINT bill_items_entry_line_key UNIQUE (entry_id, line)
);

GRANT SELECT, INSERT ON bill_items TO app_user;

ALTER TABLE bill_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY bill_items_same_business ON bill_items
  USING (business_id = nullif(current_setting('app.business_id', true), '')::uuid)
  WITH CHECK (business_id = nullif(current_setting('app.business_id', true), '')::uuid);

-- Down Migration
DROP TABLE bill_items;
