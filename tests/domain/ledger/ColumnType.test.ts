import { describe, expect, it } from "vitest";
import { ColumnName } from "@/domain/ledger/ColumnName";
import {
  COLUMN_TYPES,
  columnType,
  isColumnTypeId,
} from "@/domain/ledger/ColumnType";
import {
  InvalidColumnNameError,
  InvalidColumnValueError,
} from "@/domain/ledger/errors";

describe("column types", () => {
  it("offers text, number and date", () => {
    expect(COLUMN_TYPES.map((type) => type.id)).toEqual([
      "text",
      "number",
      "date",
    ]);
    expect(isColumnTypeId("number")).toBe(true);
    expect(isColumnTypeId("formula")).toBe(false);
  });

  it("text keeps up to 200 characters", () => {
    const text = columnType("text");
    expect(text.parse("  Blue packet ", "Note")).toBe("Blue packet");
    expect(() => text.parse("x".repeat(201), "Note")).toThrow(
      InvalidColumnValueError,
    );
  });

  it("number accepts whole and decimal numbers", () => {
    const number = columnType("number");
    expect(number.parse("1,200", "Qty")).toBe("1200");
    expect(number.parse("2.5", "Qty")).toBe("2.5");
    expect(number.parse("-3", "Qty")).toBe("-3");
    expect(() => number.parse("two", "Qty")).toThrow("Qty: enter a number");
    expect(() => number.parse("1e5", "Qty")).toThrow(InvalidColumnValueError);
  });

  it("date accepts real calendar dates only", () => {
    const date = columnType("date");
    expect(date.parse("2030-02-28", "Delivered")).toBe("2030-02-28");
    expect(() => date.parse("2030-02-30", "Delivered")).toThrow(
      "Delivered: enter a valid date.",
    );
  });
});

describe("ColumnName", () => {
  it("tidies spaces and compares without case", () => {
    const name = ColumnName.parse("  Bill   no ");
    expect(name.value).toBe("Bill no");
    expect(name.sameAs("BILL NO")).toBe(true);
  });

  it.each(["", "  ", "x".repeat(31)])("rejects %j", (raw) => {
    expect(() => ColumnName.parse(raw)).toThrow(InvalidColumnNameError);
  });
});
