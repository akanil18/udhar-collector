import type { Customer } from "@/domain/customer/Customer";
import type { LedgerSummary } from "@/domain/ledger/LedgerCalculator";

export type CustomerSort = "name" | "due";

export type CustomerWithBalance = Customer & {
  duePaise: number;
  overduePaise: number;
  lastEntryDate: string | null;
};

/** Joins customers to their totals, then filters and sorts for the list. */
export function customerOverview(
  customers: Customer[],
  summaries: Map<string, LedgerSummary>,
  options: { owingOnly: boolean; sort: CustomerSort },
): CustomerWithBalance[] {
  const rows = customers.map((customer) => {
    const summary = summaries.get(customer.id);
    return {
      ...customer,
      duePaise: summary?.duePaise ?? 0,
      overduePaise: summary?.overduePaise ?? 0,
      lastEntryDate: summary?.lastEntryDate ?? null,
    };
  });
  const shown = options.owingOnly ? rows.filter((r) => r.duePaise > 0) : rows;
  if (options.sort === "due") {
    return [...shown].sort((a, b) => b.duePaise - a.duePaise);
  }
  return shown;
}
