import type { BillItemRecord } from "./BillItem";

export type EntryKind = "bill" | "payment";

export const PAYMENT_MODES = ["cash", "upi", "bank", "other"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export function isPaymentMode(value: string): value is PaymentMode {
  return (PAYMENT_MODES as readonly string[]).includes(value);
}

/** Custom column values keyed by column id. */
export type CustomValues = Record<string, string>;

/**
 * One row of a customer's sheet. A bill raises what the customer owes, a
 * payment lowers it. Rows are never edited; a mistake is cancelled with a
 * reason and stays visible.
 */
export type LedgerEntry = {
  id: string;
  businessId: string;
  customerId: string;
  kind: EntryKind;
  amountPaise: number;
  entryDate: string;
  dueDate: string | null;
  paymentMode: PaymentMode | null;
  note: string;
  items: BillItemRecord[];
  custom: CustomValues;
  cancelledAt: Date | null;
  cancelReason: string | null;
  createdAt: Date;
};

export type NewLedgerEntry = Omit<
  LedgerEntry,
  "id" | "businessId" | "cancelledAt" | "cancelReason" | "createdAt"
>;

export function isActive(entry: LedgerEntry): boolean {
  return entry.cancelledAt === null;
}
