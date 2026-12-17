import type pg from "pg";
import type { ColumnName } from "@/domain/ledger/ColumnName";
import type { ColumnTypeId } from "@/domain/ledger/ColumnType";
import {
  ColumnNotFoundError,
  DuplicateColumnNameError,
} from "@/domain/ledger/errors";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import type {
  ColumnChanges,
  LedgerColumnReader,
  LedgerColumnWriter,
} from "@/domain/ledger/ports";
import { isUniqueViolation, isUuid } from "./pgErrors";
import { withBusinessContext } from "./withUserContext";

type ColumnRow = {
  id: string;
  business_id: string;
  name: string;
  type: ColumnTypeId;
  position: number;
  hidden: boolean;
  created_at: Date;
};

const COLUMNS = "id, business_id, name, type, position, hidden, created_at";

const toColumn = (row: ColumnRow): LedgerColumn => ({
  id: row.id,
  businessId: row.business_id,
  name: row.name,
  type: row.type,
  position: row.position,
  hidden: row.hidden,
  createdAt: row.created_at,
});

export class PgLedgerColumnRepository
  implements LedgerColumnReader, LedgerColumnWriter
{
  constructor(private readonly pool: pg.Pool) {}

  listColumns(businessId: string): Promise<LedgerColumn[]> {
    return withBusinessContext(this.pool, businessId, async (db) => {
      const { rows } = await db.query<ColumnRow>(
        `SELECT ${COLUMNS} FROM ledger_columns
         WHERE business_id = $1 ORDER BY position, created_at`,
        [businessId],
      );
      return rows.map(toColumn);
    });
  }

  async addColumn(
    businessId: string,
    column: { name: ColumnName; type: ColumnTypeId },
  ): Promise<LedgerColumn> {
    try {
      return await withBusinessContext(this.pool, businessId, async (db) => {
        const { rows } = await db.query<ColumnRow>(
          `INSERT INTO ledger_columns (business_id, name, type, position)
           VALUES ($1, $2, $3, (SELECT coalesce(max(position), 0) + 1
                                FROM ledger_columns WHERE business_id = $1))
           RETURNING ${COLUMNS}`,
          [businessId, column.name.value, column.type],
        );
        return toColumn(rows[0]);
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new DuplicateColumnNameError();
      throw error;
    }
  }

  async updateColumn(
    businessId: string,
    id: string,
    changes: ColumnChanges,
  ): Promise<LedgerColumn> {
    if (!isUuid(id)) throw new ColumnNotFoundError();
    let row: ColumnRow | undefined;
    try {
      row = await withBusinessContext(this.pool, businessId, async (db) => {
        const { rows } = await db.query<ColumnRow>(
          `UPDATE ledger_columns
           SET name = coalesce($3, name),
               hidden = coalesce($4, hidden),
               position = coalesce($5, position)
           WHERE id = $1 AND business_id = $2
           RETURNING ${COLUMNS}`,
          [
            id,
            businessId,
            changes.name?.value ?? null,
            changes.hidden ?? null,
            changes.position ?? null,
          ],
        );
        return rows[0];
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new DuplicateColumnNameError();
      throw error;
    }
    if (!row) throw new ColumnNotFoundError();
    return toColumn(row);
  }
}
