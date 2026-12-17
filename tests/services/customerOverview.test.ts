import { describe, expect, it } from "vitest";
import type { Customer } from "@/domain/customer/Customer";
import type { LedgerSummary } from "@/domain/ledger/LedgerCalculator";
import { customerOverview } from "@/services/customerOverview";

const customer = (id: string, name: string): Customer => ({
  id,
  businessId: "shop",
  name,
  mobile: "9876543210",
  createdAt: new Date(),
});

const summary = (duePaise: number): LedgerSummary => ({
  billedPaise: Math.max(duePaise, 0),
  paidPaise: 0,
  duePaise,
  overduePaise: 0,
  oldestOverdueDate: null,
  lastEntryDate: "2030-03-01",
});

const customers = [
  customer("a", "Anil"),
  customer("b", "Bharat"),
  customer("c", "Chetan"),
];
const summaries = new Map([
  ["a", summary(1_000)],
  ["b", summary(9_000)],
  ["c", summary(-500)],
]);

describe("customerOverview", () => {
  it("adds each customer's due and keeps name order", () => {
    const rows = customerOverview(customers, summaries, {
      owingOnly: false,
      sort: "name",
    });
    expect(rows.map((r) => [r.name, r.duePaise])).toEqual([
      ["Anil", 1_000],
      ["Bharat", 9_000],
      ["Chetan", -500],
    ]);
  });

  it("shows zero for customers with no entries", () => {
    const rows = customerOverview([customer("d", "Dev")], summaries, {
      owingOnly: false,
      sort: "name",
    });
    expect(rows[0]).toMatchObject({ duePaise: 0, lastEntryDate: null });
  });

  it("can show only customers who owe, highest due first", () => {
    const rows = customerOverview(customers, summaries, {
      owingOnly: true,
      sort: "due",
    });
    expect(rows.map((r) => r.name)).toEqual(["Bharat", "Anil"]);
  });
});
