import { ColumnName } from "@/domain/ledger/ColumnName";
import { isColumnTypeId } from "@/domain/ledger/ColumnType";
import {
  ColumnLimitReachedError,
  ColumnNotFoundError,
  InvalidColumnTypeError,
} from "@/domain/ledger/errors";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import type {
  LedgerColumnReader,
  LedgerColumnWriter,
} from "@/domain/ledger/ports";

/** Keeps the sheet readable on a phone. */
export const MAX_VISIBLE_COLUMNS = 10;

export type MoveDirection = "up" | "down";

export class LedgerColumnService {
  constructor(
    private readonly columns: LedgerColumnReader & LedgerColumnWriter,
  ) {}

  list(businessId: string): Promise<LedgerColumn[]> {
    return this.columns.listColumns(businessId);
  }

  async visible(businessId: string): Promise<LedgerColumn[]> {
    return (await this.list(businessId)).filter((c) => !c.hidden);
  }

  async add(
    businessId: string,
    rawName: string,
    rawType: string,
  ): Promise<LedgerColumn> {
    if (!isColumnTypeId(rawType)) throw new InvalidColumnTypeError();
    const name = ColumnName.parse(rawName);
    await this.assertRoomForOneMore(businessId);
    return this.columns.addColumn(businessId, { name, type: rawType });
  }

  async rename(businessId: string, id: string, rawName: string) {
    const name = ColumnName.parse(rawName);
    return this.columns.updateColumn(businessId, id, { name });
  }

  hide(businessId: string, id: string) {
    return this.columns.updateColumn(businessId, id, { hidden: true });
  }

  async show(businessId: string, id: string) {
    await this.assertRoomForOneMore(businessId);
    return this.columns.updateColumn(businessId, id, { hidden: false });
  }

  /** Swaps places with the neighbouring column; does nothing at the ends. */
  async move(businessId: string, id: string, direction: MoveDirection) {
    const all = await this.list(businessId);
    const index = all.findIndex((c) => c.id === id);
    if (index < 0) throw new ColumnNotFoundError();
    const neighbour = all[direction === "up" ? index - 1 : index + 1];
    if (!neighbour) return;
    const column = all[index];
    await this.columns.updateColumn(businessId, column.id, {
      position: neighbour.position,
    });
    await this.columns.updateColumn(businessId, neighbour.id, {
      position: column.position,
    });
  }

  private async assertRoomForOneMore(businessId: string) {
    if ((await this.visible(businessId)).length >= MAX_VISIBLE_COLUMNS) {
      throw new ColumnLimitReachedError(MAX_VISIBLE_COLUMNS);
    }
  }
}
