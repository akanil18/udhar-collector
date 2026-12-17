import type { LedgerEntry, PaymentMode } from "@/domain/ledger/LedgerEntry";
import { Quantity } from "@/domain/shared/Quantity";
import { formatDate } from "@/lib/format-date";
import { formatRupees } from "@/lib/format-rupees";

export const PAYMENT_MODE_LABELS: Record<PaymentMode, string> = {
  cash: "Cash",
  upi: "UPI",
  bank: "Bank transfer",
  other: "Other",
};

/** A one-line description of an entry for the sheet, statement and CSV. */
export function entryDetails(entry: LedgerEntry): string {
  const parts: string[] = [];
  if (entry.kind === "payment" && entry.paymentMode) {
    parts.push(`Paid by ${PAYMENT_MODE_LABELS[entry.paymentMode]}`);
  }
  if (entry.items.length > 0) {
    parts.push(
      entry.items
        .map(
          (item) =>
            `${item.name} ${Quantity.ofMilli(item.quantityMilli)} × ${formatRupees(item.ratePaise)}`,
        )
        .join(", "),
    );
  }
  if (entry.note) parts.push(entry.note);
  if (entry.dueDate) parts.push(`Due ${formatDate(entry.dueDate)}`);
  return parts.join(". ");
}
