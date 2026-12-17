import { describe, expect, it } from "vitest";
import { ledgerRows, summarizeLedger } from "@/domain/ledger/LedgerCalculator";
import type { LedgerEntry } from "@/domain/ledger/LedgerEntry";
import { CalendarDate } from "@/domain/shared/CalendarDate";

let counter = 0;

function entry(
  kind: LedgerEntry["kind"],
  amountPaise: number,
  entryDate: string,
  extra: Partial<LedgerEntry> = {},
): LedgerEntry {
  counter += 1;
  return {
    id: `e${String(counter).padStart(3, "0")}`,
    businessId: "shop",
    customerId: "customer",
    kind,
    amountPaise,
    entryDate,
    dueDate: null,
    paymentMode: kind === "payment" ? "cash" : null,
    note: "",
    items: [],
    custom: {},
    cancelledAt: null,
    cancelReason: null,
    createdAt: new Date(Date.UTC(2030, 0, 1) + counter * 1000),
    ...extra,
  };
}

const today = CalendarDate.parse("2030-03-15");

describe("summarizeLedger", () => {
  it("is all zero for an empty sheet", () => {
    expect(summarizeLedger([], today)).toEqual({
      billedPaise: 0,
      paidPaise: 0,
      duePaise: 0,
      overduePaise: 0,
      oldestOverdueDate: null,
      lastEntryDate: null,
    });
  });

  it("due is bills minus payments, including part payments", () => {
    const summary = summarizeLedger(
      [
        entry("bill", 50_000, "2030-03-01"),
        entry("bill", 25_050, "2030-03-02"),
        entry("payment", 30_000, "2030-03-03"),
      ],
      today,
    );
    expect(summary).toMatchObject({
      billedPaise: 75_050,
      paidPaise: 30_000,
      duePaise: 45_050,
      lastEntryDate: "2030-03-03",
    });
  });

  it("shows an overpayment as a negative due (advance)", () => {
    const summary = summarizeLedger(
      [
        entry("bill", 10_000, "2030-03-01"),
        entry("payment", 15_000, "2030-03-02"),
      ],
      today,
    );
    expect(summary.duePaise).toBe(-5_000);
  });

  it("ignores cancelled entries", () => {
    const summary = summarizeLedger(
      [
        entry("bill", 10_000, "2030-03-01"),
        entry("bill", 99_999, "2030-03-02", {
          cancelledAt: new Date(),
          cancelReason: "typo",
        }),
      ],
      today,
    );
    expect(summary.duePaise).toBe(10_000);
    expect(summary.lastEntryDate).toBe("2030-03-01");
  });

  it("counts only the unpaid part of past-due bills as overdue", () => {
    const summary = summarizeLedger(
      [
        entry("bill", 10_000, "2030-02-01", { dueDate: "2030-02-15" }),
        entry("bill", 20_000, "2030-02-10", { dueDate: "2030-03-01" }),
        entry("bill", 5_000, "2030-03-10", { dueDate: "2030-03-20" }),
        entry("payment", 12_000, "2030-03-05"),
      ],
      today,
    );
    expect(summary.overduePaise).toBe(18_000);
    expect(summary.oldestOverdueDate).toBe("2030-03-01");
  });

  it("is not overdue on the due date itself", () => {
    const summary = summarizeLedger(
      [entry("bill", 10_000, "2030-03-01", { dueDate: "2030-03-15" })],
      today,
    );
    expect(summary.overduePaise).toBe(0);
  });
});

describe("ledgerRows", () => {
  it("orders by date and carries a running balance", () => {
    const rows = ledgerRows([
      entry("payment", 4_000, "2030-03-05"),
      entry("bill", 10_000, "2030-03-01"),
      entry("bill", 1_000, "2030-03-05"),
    ]);
    expect(rows.map((r) => [r.entry.entryDate, r.balancePaise])).toEqual([
      ["2030-03-01", 10_000],
      ["2030-03-05", 6_000],
      ["2030-03-05", 7_000],
    ]);
  });

  it("keeps cancelled rows in place without changing the balance", () => {
    const rows = ledgerRows([
      entry("bill", 10_000, "2030-03-01"),
      entry("bill", 5_000, "2030-03-02", {
        cancelledAt: new Date(),
        cancelReason: "wrong customer",
      }),
    ]);
    expect(rows.map((r) => r.balancePaise)).toEqual([10_000, 10_000]);
  });
});
