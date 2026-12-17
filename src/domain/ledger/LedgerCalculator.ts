import type { CalendarDate } from "../shared/CalendarDate";
import { isActive, type LedgerEntry } from "./LedgerEntry";

export type LedgerSummary = {
  billedPaise: number;
  paidPaise: number;
  /** Negative when the customer has paid in advance. */
  duePaise: number;
  overduePaise: number;
  oldestOverdueDate: string | null;
  lastEntryDate: string | null;
};

export type LedgerRow = { entry: LedgerEntry; balancePaise: number };

export function chronological(entries: LedgerEntry[]): LedgerEntry[] {
  return [...entries].sort(
    (a, b) =>
      a.entryDate.localeCompare(b.entryDate) ||
      a.createdAt.getTime() - b.createdAt.getTime() ||
      a.id.localeCompare(b.id),
  );
}

const signed = (entry: LedgerEntry) =>
  entry.kind === "bill" ? entry.amountPaise : -entry.amountPaise;

/** Every entry, oldest first, with the balance after it. Cancelled rows change nothing. */
export function ledgerRows(entries: LedgerEntry[]): LedgerRow[] {
  let balance = 0;
  return chronological(entries).map((entry) => {
    if (isActive(entry)) balance += signed(entry);
    return { entry, balancePaise: balance };
  });
}

/**
 * Totals for one customer. Payments settle the oldest bills first, so a bill
 * is overdue only if its due date has passed and it is not yet fully paid.
 */
export function summarizeLedger(
  entries: LedgerEntry[],
  today: CalendarDate,
): LedgerSummary {
  const active = chronological(entries).filter(isActive);
  const bills = active.filter((e) => e.kind === "bill");
  const billedPaise = bills.reduce((sum, e) => sum + e.amountPaise, 0);
  const paidPaise = active
    .filter((e) => e.kind === "payment")
    .reduce((sum, e) => sum + e.amountPaise, 0);

  let unspent = paidPaise;
  let overduePaise = 0;
  let oldestOverdueDate: string | null = null;
  for (const bill of bills) {
    const covered = Math.min(unspent, bill.amountPaise);
    unspent -= covered;
    const open = bill.amountPaise - covered;
    if (open > 0 && bill.dueDate !== null && bill.dueDate < today.value) {
      overduePaise += open;
      oldestOverdueDate ??= bill.dueDate;
    }
  }

  return {
    billedPaise,
    paidPaise,
    duePaise: billedPaise - paidPaise,
    overduePaise,
    oldestOverdueDate,
    lastEntryDate: active.at(-1)?.entryDate ?? null,
  };
}
