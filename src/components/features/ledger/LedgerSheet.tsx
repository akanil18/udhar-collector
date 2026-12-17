import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import type { LedgerRow } from "@/domain/ledger/LedgerCalculator";
import { formatDate } from "@/lib/format-date";
import { formatRupees } from "@/lib/format-rupees";
import { CancelEntryForm } from "./CancelEntryForm";
import { entryDetails } from "./entry-text";

type LedgerSheetProps = {
  customerId: string;
  columns: LedgerColumn[];
  rows: LedgerRow[];
};

const cell = "px-3 py-3 align-top";
const money = `${cell} text-right tabular-nums whitespace-nowrap`;

/** The customer's sheet, newest row first, scrolling sideways on phones. */
export function LedgerSheet({ customerId, columns, rows }: LedgerSheetProps) {
  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-mist bg-white p-6 text-ink/80">
        No entries yet. Add a bill when the customer buys on credit, and a
        payment when they pay.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-mist bg-white">
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <caption className="sr-only">
          Every bill and payment, newest first
        </caption>
        <thead className="bg-mist-soft text-sm">
          <tr>
            <th scope="col" className={cell}>
              Date
            </th>
            <th scope="col" className={cell}>
              Details
            </th>
            {columns.map((column) => (
              <th key={column.id} scope="col" className={cell}>
                {column.name}
              </th>
            ))}
            <th scope="col" className={`${cell} text-right`}>
              Bill
            </th>
            <th scope="col" className={`${cell} text-right`}>
              Payment
            </th>
            <th scope="col" className={`${cell} text-right`}>
              Balance
            </th>
            <th scope="col" className={cell}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-mist">
          {[...rows].reverse().map(({ entry, balancePaise }) => {
            const cancelled = entry.cancelledAt !== null;
            const amount = formatRupees(entry.amountPaise);
            return (
              <tr
                key={entry.id}
                className={cancelled ? "text-ink/50" : undefined}
              >
                <td className={`${cell} whitespace-nowrap`}>
                  {formatDate(entry.entryDate)}
                </td>
                <td className={`${cell} min-w-48`}>
                  <span className={cancelled ? "line-through" : undefined}>
                    {entryDetails(entry) ||
                      (entry.kind === "bill" ? "Bill" : "Payment")}
                  </span>
                  {cancelled && (
                    <span className="mt-1 block text-sm font-semibold text-due-text">
                      Cancelled: {entry.cancelReason}
                    </span>
                  )}
                </td>
                {columns.map((column) => (
                  <td key={column.id} className={cell}>
                    {entry.custom[column.id] ?? ""}
                  </td>
                ))}
                <td className={`${money} text-due-text`}>
                  {entry.kind === "bill" && (
                    <span className={cancelled ? "line-through" : undefined}>
                      {amount}
                    </span>
                  )}
                </td>
                <td className={`${money} text-brand-dark`}>
                  {entry.kind === "payment" && (
                    <span className={cancelled ? "line-through" : undefined}>
                      {amount}
                    </span>
                  )}
                </td>
                <td className={`${money} font-semibold`}>
                  {formatRupees(balancePaise)}
                </td>
                <td className={cell}>
                  {!cancelled && (
                    <CancelEntryForm
                      customerId={customerId}
                      entryId={entry.id}
                    />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
