import { summarizeLedger } from "../ledger/LedgerCalculator";
import { isActive, type LedgerEntry } from "../ledger/LedgerEntry";
import type { CalendarDate } from "../shared/CalendarDate";

export type MonthTotals = {
  month: string;
  billedPaise: number;
  collectedPaise: number;
};

export type CustomerDue = {
  customerId: string;
  duePaise: number;
  overduePaise: number;
};

export type ShopOverview = {
  outstandingPaise: number;
  advancePaise: number;
  customersOwing: number;
  overduePaise: number;
  customersOverdue: number;
  billedThisMonthPaise: number;
  collectedThisMonthPaise: number;
  topDues: CustomerDue[];
  months: MonthTotals[];
  recent: LedgerEntry[];
};

const TOP_DUES = 5;
const RECENT_ENTRIES = 8;

function lastMonths(today: CalendarDate, count: number): string[] {
  const [year, month] = today.monthKey().split("-").map(Number);
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(year, month - 1 - (count - 1 - i), 1));
    return date.toISOString().slice(0, 7);
  });
}

function dues(entries: LedgerEntry[], today: CalendarDate): CustomerDue[] {
  const byCustomer = new Map<string, LedgerEntry[]>();
  for (const entry of entries) {
    byCustomer.set(entry.customerId, [
      ...(byCustomer.get(entry.customerId) ?? []),
      entry,
    ]);
  }
  return [...byCustomer].map(([customerId, list]) => {
    const summary = summarizeLedger(list, today);
    return {
      customerId,
      duePaise: summary.duePaise,
      overduePaise: summary.overduePaise,
    };
  });
}

/** Everything the dashboard shows, worked out from the shop's entries. */
export function shopOverview(
  entries: LedgerEntry[],
  today: CalendarDate,
  monthCount = 6,
): ShopOverview {
  const active = entries.filter(isActive);
  const perCustomer = dues(entries, today);
  const owing = perCustomer.filter((d) => d.duePaise > 0);
  const overdue = perCustomer.filter((d) => d.overduePaise > 0);

  const months = lastMonths(today, monthCount).map((month) => ({
    month,
    billedPaise: 0,
    collectedPaise: 0,
  }));
  const byMonth = new Map(months.map((m) => [m.month, m]));
  for (const entry of active) {
    const totals = byMonth.get(entry.entryDate.slice(0, 7));
    if (!totals) continue;
    if (entry.kind === "bill") totals.billedPaise += entry.amountPaise;
    else totals.collectedPaise += entry.amountPaise;
  }
  const thisMonth = months.at(-1);

  const sum = (list: CustomerDue[], pick: (d: CustomerDue) => number) =>
    list.reduce((total, d) => total + pick(d), 0);

  return {
    outstandingPaise: sum(owing, (d) => d.duePaise),
    advancePaise: -sum(
      perCustomer.filter((d) => d.duePaise < 0),
      (d) => d.duePaise,
    ),
    customersOwing: owing.length,
    overduePaise: sum(overdue, (d) => d.overduePaise),
    customersOverdue: overdue.length,
    billedThisMonthPaise: thisMonth?.billedPaise ?? 0,
    collectedThisMonthPaise: thisMonth?.collectedPaise ?? 0,
    topDues: [...owing]
      .sort((a, b) => b.duePaise - a.duePaise)
      .slice(0, TOP_DUES),
    months,
    recent: [...active]
      .sort(
        (a, b) =>
          b.entryDate.localeCompare(a.entryDate) ||
          b.createdAt.getTime() - a.createdAt.getTime(),
      )
      .slice(0, RECENT_ENTRIES),
  };
}
