import { BillItem } from "@/domain/ledger/BillItem";
import { Money } from "@/domain/shared/Money";
import { Quantity } from "@/domain/shared/Quantity";

/** The line total in paise while typing, or null until the row is valid. */
export function previewLineTotal(row: {
  name: string;
  quantity: string;
  rate: string;
}): number | null {
  try {
    return BillItem.create(
      row.name,
      Quantity.parse(row.quantity),
      Money.parseRupees(row.rate),
    ).amount.paise;
  } catch {
    return null;
  }
}
