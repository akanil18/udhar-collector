import type { ColumnTypeId } from "./ColumnType";

/** An extra column the owner added to every customer's sheet. */
export type LedgerColumn = {
  id: string;
  businessId: string;
  name: string;
  type: ColumnTypeId;
  position: number;
  /** Hidden columns keep their values; they are just not shown. */
  hidden: boolean;
  createdAt: Date;
};
