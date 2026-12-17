import { describe, expect, it } from "vitest";
import { statementTable } from "@/components/features/ledger/statement-rows";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import type { LedgerEntry } from "@/domain/ledger/LedgerEntry";

const column: LedgerColumn = {
  id: "col1",
  businessId: "shop",
  name: "Bill no",
  type: "text",
  position: 1,
  hidden: false,
  createdAt: new Date(),
};

const entry: LedgerEntry = {
  id: "e1",
  businessId: "shop",
  customerId: "c1",
  kind: "bill",
  amountPaise: 12_000,
  entryDate: "2030-03-01",
  dueDate: null,
  paymentMode: null,
  note: "Groceries",
  items: [],
  custom: { col1: "A-17" },
  cancelledAt: null,
  cancelReason: null,
  createdAt: new Date(),
};

describe("statementTable", () => {
  it("puts custom columns between details and amounts", () => {
    const [header, row] = statementTable(
      [column],
      [{ entry, balancePaise: 12_000 }],
    );
    expect(header).toEqual([
      "Date",
      "Type",
      "Details",
      "Bill no",
      "Bill",
      "Payment",
      "Balance",
      "Status",
    ]);
    expect(row).toEqual([
      "2030-03-01",
      "Bill",
      "Groceries",
      "A-17",
      "₹120",
      "",
      "₹120",
      "",
    ]);
  });

  it("marks cancelled rows with their reason", () => {
    const [, row] = statementTable(
      [],
      [
        {
          entry: { ...entry, cancelledAt: new Date(), cancelReason: "Typo" },
          balancePaise: 0,
        },
      ],
    );
    expect(row.at(-1)).toBe("Cancelled: Typo");
  });
});
