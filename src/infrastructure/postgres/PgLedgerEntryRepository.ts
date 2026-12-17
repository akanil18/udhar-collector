import type pg from "pg";
import type { BillItemRecord } from "@/domain/ledger/BillItem";
import {
  EntryAlreadyCancelledError,
  EntryNotFoundError,
} from "@/domain/ledger/errors";
import type {
  CustomValues,
  EntryKind,
  LedgerEntry,
  NewLedgerEntry,
  PaymentMode,
} from "@/domain/ledger/LedgerEntry";
import type {
  LedgerEntryReader,
  LedgerEntryWriter,
} from "@/domain/ledger/ports";
import type { Queryable } from "./createPool";
import { isUuid } from "./pgErrors";
import { withBusinessContext } from "./withUserContext";

type EntryRow = {
  id: string;
  business_id: string;
  customer_id: string;
  kind: EntryKind;
  amount_paise: string;
  entry_date: string;
  due_date: string | null;
  payment_mode: PaymentMode | null;
  note: string;
  items: BillItemRecord[];
  custom: CustomValues;
  cancelled_at: Date | null;
  cancel_reason: string | null;
  created_at: Date;
};

const SELECT_ENTRIES = `
  SELECT e.id, e.business_id, e.customer_id, e.kind, e.amount_paise,
         e.entry_date::text AS entry_date, e.due_date::text AS due_date,
         e.payment_mode, e.note, e.custom, e.cancelled_at, e.cancel_reason,
         e.created_at,
         coalesce((
           SELECT json_agg(json_build_object(
                    'name', i.name, 'quantityMilli', i.quantity_milli,
                    'ratePaise', i.rate_paise, 'amountPaise', i.amount_paise)
                  ORDER BY i.line)
           FROM bill_items i WHERE i.entry_id = e.id
         ), '[]') AS items
  FROM ledger_entries e`;

const ORDER = "ORDER BY e.entry_date, e.created_at, e.id";

const toEntry = (row: EntryRow): LedgerEntry => ({
  id: row.id,
  businessId: row.business_id,
  customerId: row.customer_id,
  kind: row.kind,
  amountPaise: Number(row.amount_paise),
  entryDate: row.entry_date,
  dueDate: row.due_date,
  paymentMode: row.payment_mode,
  note: row.note,
  items: row.items,
  custom: row.custom,
  cancelledAt: row.cancelled_at,
  cancelReason: row.cancel_reason,
  createdAt: row.created_at,
});

async function selectOne(
  db: Queryable,
  businessId: string,
  id: string,
): Promise<LedgerEntry | null> {
  const { rows } = await db.query<EntryRow>(
    `${SELECT_ENTRIES} WHERE e.id = $1 AND e.business_id = $2`,
    [id, businessId],
  );
  return rows[0] ? toEntry(rows[0]) : null;
}

export class PgLedgerEntryRepository
  implements LedgerEntryReader, LedgerEntryWriter
{
  constructor(private readonly pool: pg.Pool) {}

  findEntry(businessId: string, id: string): Promise<LedgerEntry | null> {
    if (!isUuid(id)) return Promise.resolve(null);
    return withBusinessContext(this.pool, businessId, (db) =>
      selectOne(db, businessId, id),
    );
  }

  listForCustomer(
    businessId: string,
    customerId: string,
  ): Promise<LedgerEntry[]> {
    if (!isUuid(customerId)) return Promise.resolve([]);
    return withBusinessContext(this.pool, businessId, async (db) => {
      const { rows } = await db.query<EntryRow>(
        `${SELECT_ENTRIES} WHERE e.business_id = $1 AND e.customer_id = $2 ${ORDER}`,
        [businessId, customerId],
      );
      return rows.map(toEntry);
    });
  }

  listForBusiness(businessId: string): Promise<LedgerEntry[]> {
    return withBusinessContext(this.pool, businessId, async (db) => {
      const { rows } = await db.query<EntryRow>(
        `${SELECT_ENTRIES} WHERE e.business_id = $1 ${ORDER}`,
        [businessId],
      );
      return rows.map(toEntry);
    });
  }

  addEntry(businessId: string, entry: NewLedgerEntry): Promise<LedgerEntry> {
    return withBusinessContext(this.pool, businessId, async (db) => {
      const { rows } = await db.query<{ id: string }>(
        `INSERT INTO ledger_entries (business_id, customer_id, kind, amount_paise,
           entry_date, due_date, payment_mode, note, custom)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [
          businessId,
          entry.customerId,
          entry.kind,
          entry.amountPaise,
          entry.entryDate,
          entry.dueDate,
          entry.paymentMode,
          entry.note,
          JSON.stringify(entry.custom),
        ],
      );
      const id = rows[0].id;
      if (entry.items.length > 0)
        await insertItems(db, businessId, id, entry.items);
      const saved = await selectOne(db, businessId, id);
      if (!saved) throw new EntryNotFoundError();
      return saved;
    });
  }

  async cancelEntry(
    businessId: string,
    id: string,
    reason: string,
    at: Date,
  ): Promise<LedgerEntry> {
    if (!isUuid(id)) throw new EntryNotFoundError();
    return withBusinessContext(this.pool, businessId, async (db) => {
      const existing = await selectOne(db, businessId, id);
      if (!existing) throw new EntryNotFoundError();
      if (existing.cancelledAt) throw new EntryAlreadyCancelledError();
      await db.query(
        `UPDATE ledger_entries SET cancelled_at = $3, cancel_reason = $4
         WHERE id = $1 AND business_id = $2 AND cancelled_at IS NULL`,
        [id, businessId, at, reason],
      );
      return { ...existing, cancelledAt: at, cancelReason: reason };
    });
  }
}

function insertItems(
  db: Queryable,
  businessId: string,
  entryId: string,
  items: BillItemRecord[],
) {
  return db.query(
    `INSERT INTO bill_items (business_id, entry_id, line, name,
       quantity_milli, rate_paise, amount_paise)
     SELECT $1, $2, t.line - 1, t.name, t.quantity, t.rate, t.amount
     FROM unnest($3::text[], $4::bigint[], $5::bigint[], $6::bigint[])
       WITH ORDINALITY AS t(name, quantity, rate, amount, line)`,
    [
      businessId,
      entryId,
      items.map((i) => i.name),
      items.map((i) => i.quantityMilli),
      items.map((i) => i.ratePaise),
      items.map((i) => i.amountPaise),
    ],
  );
}
