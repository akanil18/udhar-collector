import Link from "next/link";
import type { LedgerEntry } from "@/domain/ledger/LedgerEntry";
import { formatDate } from "@/lib/format-date";
import { formatRupees } from "@/lib/format-rupees";

type RecentEntriesProps = {
  entries: LedgerEntry[];
  names: Map<string, string>;
};

export function RecentEntries({ entries, names }: RecentEntriesProps) {
  if (entries.length === 0) {
    return <p className="text-ink/80">Bills and payments will show up here.</p>;
  }
  return (
    <ul className="divide-y divide-mist rounded-2xl border border-mist bg-white">
      {entries.map((entry) => {
        const isBill = entry.kind === "bill";
        return (
          <li key={entry.id}>
            <Link
              href={`/customers/${entry.customerId}`}
              className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-mist-soft"
            >
              <span className="flex flex-col">
                <span className="font-semibold">
                  {names.get(entry.customerId)}
                </span>
                <span className="text-sm text-ink/70">
                  {isBill ? "Bill" : "Payment"} on {formatDate(entry.entryDate)}
                </span>
              </span>
              <span
                className={`font-bold tabular-nums ${isBill ? "text-due-text" : "text-brand-dark"}`}
              >
                {isBill ? "+" : "−"}
                {formatRupees(entry.amountPaise)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
