import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import type { LedgerRow } from "@/domain/ledger/LedgerCalculator";
import { formatRupees } from "@/lib/format-rupees";
import { entryDetails } from "./entry-text";

/** The sheet as plain text rows, oldest first: used by the CSV download. */
export function statementTable(
  columns: LedgerColumn[],
  rows: LedgerRow[],
): string[][] {
  const header = [
    "Date",
    "Type",
    "Details",
    ...columns.map((c) => c.name),
    "Bill",
    "Payment",
    "Balance",
    "Status",
  ];
  const body = rows.map(({ entry, balancePaise }) => [
    entry.entryDate,
    entry.kind === "bill" ? "Bill" : "Payment",
    entryDetails(entry),
    ...columns.map((c) => entry.custom[c.id] ?? ""),
    entry.kind === "bill" ? formatRupees(entry.amountPaise) : "",
    entry.kind === "payment" ? formatRupees(entry.amountPaise) : "",
    formatRupees(balancePaise),
    entry.cancelledAt ? `Cancelled: ${entry.cancelReason}` : "",
  ]);
  return [header, ...body];
}
