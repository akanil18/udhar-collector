import type { Clock } from "@/domain/auth/ports";
import type { Customer } from "@/domain/customer/Customer";
import { CustomerNotFoundError } from "@/domain/customer/errors";
import type { CustomerReader } from "@/domain/customer/ports";
import { BillItem } from "@/domain/ledger/BillItem";
import { columnType } from "@/domain/ledger/ColumnType";
import {
  DueDateBeforeBillError,
  EmptyBillError,
  FutureDateError,
  InvalidCancelReasonError,
  InvalidNoteError,
  InvalidPaymentModeError,
  TooManyItemsError,
  ZeroAmountError,
} from "@/domain/ledger/errors";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import {
  ledgerRows,
  summarizeLedger,
  type LedgerRow,
  type LedgerSummary,
} from "@/domain/ledger/LedgerCalculator";
import {
  isPaymentMode,
  type CustomValues,
  type LedgerEntry,
} from "@/domain/ledger/LedgerEntry";
import type {
  LedgerColumnReader,
  LedgerEntryReader,
  LedgerEntryWriter,
} from "@/domain/ledger/ports";
import { CalendarDate } from "@/domain/shared/CalendarDate";
import { Money } from "@/domain/shared/Money";
import { Quantity } from "@/domain/shared/Quantity";

export const MAX_BILL_ITEMS = 50;
const MAX_TEXT = 200;

export type ItemInput = { name: string; quantity: string; rate: string };

export type BillInput = {
  date: string;
  dueDate?: string;
  items: ItemInput[];
  /** Used only when there are no items. */
  amount?: string;
  note?: string;
  custom?: Record<string, string>;
};

export type PaymentInput = {
  date: string;
  amount: string;
  mode: string;
  note?: string;
  custom?: Record<string, string>;
};

export type CustomerSheet = {
  customer: Customer;
  columns: LedgerColumn[];
  rows: LedgerRow[];
  summary: LedgerSummary;
};

type Dependencies = {
  customers: CustomerReader;
  columns: LedgerColumnReader;
  entries: LedgerEntryReader & LedgerEntryWriter;
  clock: Clock;
};

const isBlank = (item: ItemInput) =>
  [item.name, item.quantity, item.rate].every((v) => v.trim() === "");

export class LedgerService {
  constructor(private readonly deps: Dependencies) {}

  async addBill(
    businessId: string,
    customerId: string,
    input: BillInput,
  ): Promise<LedgerEntry> {
    await this.requireCustomer(businessId, customerId);
    const date = this.pastOrToday(input.date);
    const dueDate = this.dueDate(date, input.dueDate);
    const items = this.items(input.items);
    const amount = items.length
      ? Money.sum(items.map((i) => i.amount))
      : this.typedAmount(input.amount);
    if (!amount.isPositive()) throw new ZeroAmountError();

    return this.deps.entries.addEntry(businessId, {
      customerId,
      kind: "bill",
      amountPaise: amount.paise,
      entryDate: date.value,
      dueDate,
      paymentMode: null,
      note: this.note(input.note),
      items: items.map((i) => i.toRecord()),
      custom: await this.custom(businessId, input.custom),
    });
  }

  async addPayment(
    businessId: string,
    customerId: string,
    input: PaymentInput,
  ): Promise<LedgerEntry> {
    await this.requireCustomer(businessId, customerId);
    const date = this.pastOrToday(input.date);
    const amount = Money.parseRupees(input.amount);
    if (!amount.isPositive()) throw new ZeroAmountError();
    if (!isPaymentMode(input.mode)) throw new InvalidPaymentModeError();

    return this.deps.entries.addEntry(businessId, {
      customerId,
      kind: "payment",
      amountPaise: amount.paise,
      entryDate: date.value,
      dueDate: null,
      paymentMode: input.mode,
      note: this.note(input.note),
      items: [],
      custom: await this.custom(businessId, input.custom),
    });
  }

  /** Mistakes are cancelled, never edited or deleted, so the history stays honest. */
  async cancel(businessId: string, entryId: string, rawReason: string) {
    const reason = rawReason.trim();
    if (reason.length === 0 || reason.length > MAX_TEXT) {
      throw new InvalidCancelReasonError();
    }
    return this.deps.entries.cancelEntry(
      businessId,
      entryId,
      reason,
      this.deps.clock.now(),
    );
  }

  async sheet(businessId: string, customerId: string): Promise<CustomerSheet> {
    const customer = await this.requireCustomer(businessId, customerId);
    const [columns, entries] = await Promise.all([
      this.deps.columns.listColumns(businessId),
      this.deps.entries.listForCustomer(businessId, customerId),
    ]);
    return {
      customer,
      columns: columns.filter((c) => !c.hidden),
      rows: ledgerRows(entries),
      summary: summarizeLedger(entries, this.today()),
    };
  }

  /** Totals per customer id, for lists and the dashboard. */
  async customerSummaries(
    businessId: string,
  ): Promise<Map<string, LedgerSummary>> {
    const byCustomer = new Map<string, LedgerEntry[]>();
    for (const entry of await this.deps.entries.listForBusiness(businessId)) {
      const list = byCustomer.get(entry.customerId) ?? [];
      list.push(entry);
      byCustomer.set(entry.customerId, list);
    }
    const today = this.today();
    return new Map(
      [...byCustomer].map(([id, list]) => [id, summarizeLedger(list, today)]),
    );
  }

  today(): CalendarDate {
    return CalendarDate.today(this.deps.clock.now());
  }

  private async requireCustomer(businessId: string, customerId: string) {
    const customer = await this.deps.customers.findById(businessId, customerId);
    if (!customer) throw new CustomerNotFoundError();
    return customer;
  }

  private pastOrToday(raw: string): CalendarDate {
    const date = CalendarDate.parse(raw);
    if (date.isAfter(this.today())) throw new FutureDateError();
    return date;
  }

  private dueDate(billDate: CalendarDate, raw?: string): string | null {
    if (!raw?.trim()) return null;
    const due = CalendarDate.parse(raw);
    if (due.isBefore(billDate)) throw new DueDateBeforeBillError();
    return due.value;
  }

  private items(inputs: ItemInput[]): BillItem[] {
    const filled = inputs.filter((item) => !isBlank(item));
    if (filled.length > MAX_BILL_ITEMS) {
      throw new TooManyItemsError(MAX_BILL_ITEMS);
    }
    return filled.map((item) =>
      BillItem.create(
        item.name,
        Quantity.parse(item.quantity),
        Money.parseRupees(item.rate),
      ),
    );
  }

  private typedAmount(raw?: string): Money {
    if (!raw?.trim()) throw new EmptyBillError();
    return Money.parseRupees(raw);
  }

  private note(raw = ""): string {
    const note = raw.trim();
    if (note.length > MAX_TEXT) throw new InvalidNoteError();
    return note;
  }

  private async custom(
    businessId: string,
    raw: Record<string, string> = {},
  ): Promise<CustomValues> {
    const columns = await this.deps.columns.listColumns(businessId);
    const values: CustomValues = {};
    for (const column of columns.filter((c) => !c.hidden)) {
      const typed = raw[column.id]?.trim();
      if (!typed) continue;
      values[column.id] = columnType(column.type).parse(typed, column.name);
    }
    return values;
  }
}
