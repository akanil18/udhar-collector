import { describe, expect, it } from "vitest";
import type { LedgerEntry } from "@/domain/ledger/LedgerEntry";
import { shopOverview } from "@/domain/reports/ShopOverview";
import { CalendarDate } from "@/domain/shared/CalendarDate";

let counter = 0;
function entry(
  customerId: string,
  kind: LedgerEntry["kind"],
  amountPaise: number,
  entryDate: string,
  extra: Partial<LedgerEntry> = {},
): LedgerEntry {
  counter += 1;
  return {
    id: `e${counter}`,
    businessId: "shop",
    customerId,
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

describe("shopOverview", () => {
  const entries = [
    entry("a", "bill", 50_000, "2030-01-10", { dueDate: "2030-02-01" }),
    entry("a", "payment", 10_000, "2030-03-02"),
    entry("b", "bill", 20_000, "2030-03-05"),
    entry("c", "bill", 5_000, "2030-02-20"),
    entry("c", "payment", 8_000, "2030-03-10"),
    entry("d", "bill", 99_000, "2030-03-11", {
      cancelledAt: new Date(),
      cancelReason: "typo",
    }),
  ];
  const overview = shopOverview(entries, today);

  it("adds up what customers owe and what was paid in advance", () => {
    expect(overview.outstandingPaise).toBe(60_000);
    expect(overview.customersOwing).toBe(2);
    expect(overview.advancePaise).toBe(3_000);
  });

  it("counts overdue money and customers", () => {
    expect(overview.overduePaise).toBe(40_000);
    expect(overview.customersOverdue).toBe(1);
  });

  it("totals this month's bills and collections, without cancelled rows", () => {
    expect(overview.billedThisMonthPaise).toBe(20_000);
    expect(overview.collectedThisMonthPaise).toBe(18_000);
  });

  it("lists the biggest dues first", () => {
    expect(overview.topDues.map((d) => [d.customerId, d.duePaise])).toEqual([
      ["a", 40_000],
      ["b", 20_000],
    ]);
  });

  it("gives six months of totals ending this month", () => {
    expect(overview.months.map((m) => m.month)).toEqual([
      "2029-10",
      "2029-11",
      "2029-12",
      "2030-01",
      "2030-02",
      "2030-03",
    ]);
    expect(overview.months[3]).toEqual({
      month: "2030-01",
      billedPaise: 50_000,
      collectedPaise: 0,
    });
  });

  it("shows the newest active entries first", () => {
    expect(overview.recent.map((e) => e.entryDate)).toEqual([
      "2030-03-10",
      "2030-03-05",
      "2030-03-02",
      "2030-02-20",
      "2030-01-10",
    ]);
  });

  it("is all zero for a new shop", () => {
    const empty = shopOverview([], today);
    expect(empty.outstandingPaise).toBe(0);
    expect(empty.topDues).toEqual([]);
    expect(empty.months).toHaveLength(6);
  });
});
