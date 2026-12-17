import type { ColumnName } from "./ColumnName";
import type { ColumnTypeId } from "./ColumnType";
import type { LedgerColumn } from "./LedgerColumn";
import type { LedgerEntry, NewLedgerEntry } from "./LedgerEntry";

export type ColumnChanges = {
  name?: ColumnName;
  hidden?: boolean;
  position?: number;
};

export interface LedgerColumnReader {
  /** All of a shop's columns, hidden ones too, by position. */
  listColumns(businessId: string): Promise<LedgerColumn[]>;
}

export interface LedgerColumnWriter {
  /** Adds at the end. Throws DuplicateColumnNameError. */
  addColumn(
    businessId: string,
    column: { name: ColumnName; type: ColumnTypeId },
  ): Promise<LedgerColumn>;
  /** Throws ColumnNotFoundError or DuplicateColumnNameError. */
  updateColumn(
    businessId: string,
    id: string,
    changes: ColumnChanges,
  ): Promise<LedgerColumn>;
}

export interface LedgerEntryReader {
  findEntry(businessId: string, id: string): Promise<LedgerEntry | null>;
  listForCustomer(
    businessId: string,
    customerId: string,
  ): Promise<LedgerEntry[]>;
  /** Every entry of the shop, for totals and reports. */
  listForBusiness(businessId: string): Promise<LedgerEntry[]>;
}

export interface LedgerEntryWriter {
  addEntry(businessId: string, entry: NewLedgerEntry): Promise<LedgerEntry>;
  /** Throws EntryNotFoundError or EntryAlreadyCancelledError. */
  cancelEntry(
    businessId: string,
    id: string,
    reason: string,
    at: Date,
  ): Promise<LedgerEntry>;
}
