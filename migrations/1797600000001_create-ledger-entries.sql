-- Up Migration
-- Lets entries point at (business_id, id) so a row can never name another shop's customer.
ALTER TABLE customers ADD CONSTRAINT customers_business_id_id_key UNIQUE (business_id, id);

CREATE TABLE ledger_entries (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id   uuid        NOT NULL,
  customer_id   uuid        NOT NULL,
  kind          text        NOT NULL CHECK (kind IN ('bill', 'payment')),
  amount_paise  bigint      NOT NULL CHECK (amount_paise > 0),
  entry_date    date        NOT NULL,
  due_date      date,
  payment_mode  text        CHECK (payment_mode IN ('cash', 'upi', 'bank', 'other')),
  note          text        NOT NULL DEFAULT '' CHECK (length(note) <= 200),
  custom        jsonb       NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(custom) = 'object'),
  cancelled_at  timestamptz,
  cancel_reason text        CHECK (length(cancel_reason) BETWEEN 1 AND 200),
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ledger_entries_business_id_id_key UNIQUE (business_id, id),
  CONSTRAINT ledger_entries_customer_fkey FOREIGN KEY (business_id, customer_id)
    REFERENCES customers (business_id, id) ON DELETE CASCADE,
  CONSTRAINT ledger_entries_due_after_entry
    CHECK (due_date IS NULL OR (kind = 'bill' AND due_date >= entry_date)),
  CONSTRAINT ledger_entries_mode_matches_kind
    CHECK ((kind = 'payment') = (payment_mode IS NOT NULL)),
  CONSTRAINT ledger_entries_cancel_pair
    CHECK ((cancelled_at IS NULL) = (cancel_reason IS NULL))
);

CREATE INDEX ledger_entries_customer_idx
  ON ledger_entries (business_id, customer_id, entry_date);

-- Entries are never edited: the app may only fill in the cancel fields.
GRANT SELECT, INSERT ON ledger_entries TO app_user;
GRANT UPDATE (cancelled_at, cancel_reason) ON ledger_entries TO app_user;

ALTER TABLE ledger_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY ledger_entries_same_business ON ledger_entries
  USING (business_id = nullif(current_setting('app.business_id', true), '')::uuid)
  WITH CHECK (business_id = nullif(current_setting('app.business_id', true), '')::uuid);

-- Down Migration
DROP TABLE ledger_entries;
ALTER TABLE customers DROP CONSTRAINT customers_business_id_id_key;
