import { CalendarDate } from "../shared/CalendarDate";
import { InvalidColumnValueError } from "./errors";

export type ColumnTypeId = "text" | "number" | "date";

/**
 * How one kind of custom column checks and stores what the owner types.
 * Values are stored as text so no number ever becomes a float.
 */
export interface ColumnType {
  readonly id: ColumnTypeId;
  readonly label: string;
  readonly inputMode: "text" | "decimal" | "date";
  /** Returns the value to store; throws InvalidColumnValueError. */
  parse(raw: string, columnName: string): string;
}

const MAX_TEXT_LENGTH = 200;
const DECIMAL = /^-?\d{1,12}(\.\d{1,4})?$/;

export class TextColumnType implements ColumnType {
  readonly id = "text";
  readonly label = "Text";
  readonly inputMode = "text";

  parse(raw: string, columnName: string): string {
    const value = raw.trim();
    if (value.length > MAX_TEXT_LENGTH) {
      throw new InvalidColumnValueError(
        columnName,
        "use up to 200 characters.",
      );
    }
    return value;
  }
}

export class NumberColumnType implements ColumnType {
  readonly id = "number";
  readonly label = "Number";
  readonly inputMode = "decimal";

  parse(raw: string, columnName: string): string {
    const value = raw.replace(/[,\s]/g, "");
    if (!DECIMAL.test(value)) {
      throw new InvalidColumnValueError(
        columnName,
        "enter a number, like 12 or 2.5.",
      );
    }
    return value;
  }
}

export class DateColumnType implements ColumnType {
  readonly id = "date";
  readonly label = "Date";
  readonly inputMode = "date";

  parse(raw: string, columnName: string): string {
    try {
      return CalendarDate.parse(raw).value;
    } catch {
      throw new InvalidColumnValueError(columnName, "enter a valid date.");
    }
  }
}

export const COLUMN_TYPES: readonly ColumnType[] = [
  new TextColumnType(),
  new NumberColumnType(),
  new DateColumnType(),
];

export function isColumnTypeId(value: string): value is ColumnTypeId {
  return COLUMN_TYPES.some((type) => type.id === value);
}

export function columnType(id: ColumnTypeId): ColumnType {
  const found = COLUMN_TYPES.find((type) => type.id === id);
  if (!found) throw new Error(`Unknown column type ${id}`);
  return found;
}
