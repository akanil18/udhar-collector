import { randomUUID } from "node:crypto";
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

export class InMemoryLedgerColumnRepository
  implements LedgerColumnReader, LedgerColumnWriter
{
  private readonly columns = new Map<string, LedgerColumn>();

  async listColumns(businessId: string): Promise<LedgerColumn[]> {
    return [...this.columns.values()]
      .filter((c) => c.businessId === businessId)
      .sort((a, b) => a.position - b.position);
  }

  async addColumn(
    businessId: string,
    column: { name: ColumnName; type: ColumnTypeId },
  ): Promise<LedgerColumn> {
    const existing = await this.listColumns(businessId);
    this.assertNameFree(existing, column.name);
    const created: LedgerColumn = {
      id: randomUUID(),
      businessId,
      name: column.name.value,
      type: column.type,
      position: (existing.at(-1)?.position ?? 0) + 1,
      hidden: false,
      createdAt: new Date(),
    };
    this.columns.set(created.id, created);
    return created;
  }

  async updateColumn(
    businessId: string,
    id: string,
    changes: ColumnChanges,
  ): Promise<LedgerColumn> {
    const column = this.columns.get(id);
    if (!column || column.businessId !== businessId) {
      throw new ColumnNotFoundError();
    }
    if (changes.name) {
      const others = (await this.listColumns(businessId)).filter(
        (c) => c.id !== id,
      );
      this.assertNameFree(others, changes.name);
    }
    const updated: LedgerColumn = {
      ...column,
      name: changes.name?.value ?? column.name,
      hidden: changes.hidden ?? column.hidden,
      position: changes.position ?? column.position,
    };
    this.columns.set(id, updated);
    return updated;
  }

  private assertNameFree(columns: LedgerColumn[], name: ColumnName) {
    if (columns.some((c) => name.sameAs(c.name))) {
      throw new DuplicateColumnNameError();
    }
  }
}
