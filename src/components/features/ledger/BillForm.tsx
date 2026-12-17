"use client";

import { useActionState, useState } from "react";
import { addBill } from "@/app/(app)/customers/[id]/actions";
import { FormError } from "@/components/features/auth/FormError";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import { CalendarDate } from "@/domain/shared/CalendarDate";
import { formatRupees } from "@/lib/format-rupees";
import { CustomFields } from "./CustomFields";
import { previewLineTotal } from "./line-total";

type BillFormProps = {
  customerId: string;
  columns: LedgerColumn[];
  today: string;
};

type ItemRow = { key: number; name: string; quantity: string; rate: string };

const DUE_IN_DAYS = [7, 15, 30];
let nextKey = 1;

function daysAfter(isoDate: string, days: number): string {
  try {
    return CalendarDate.parse(isoDate).addDays(days).value;
  } catch {
    return "";
  }
}

const emptyRow = (): ItemRow => ({
  key: nextKey++,
  name: "",
  quantity: "1",
  rate: "",
});

export function BillForm({ customerId, columns, today }: BillFormProps) {
  const [state, formAction, pending] = useActionState(addBill, {});
  const [items, setItems] = useState<ItemRow[]>(() => [emptyRow()]);
  const [dueDate, setDueDate] = useState("");
  const [billDate, setBillDate] = useState(today);
  const saved = state.values ?? {};

  const totals = items.map(previewLineTotal);
  const itemsTotal = totals.reduce<number>((sum, t) => sum + (t ?? 0), 0);
  const hasItems = items.some((item) => item.name.trim() !== "");

  const update = (key: number, change: Partial<ItemRow>) =>
    setItems((rows) =>
      rows.map((row) => (row.key === key ? { ...row, ...change } : row)),
    );

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <FormError message={state.error} />
      <input type="hidden" name="customerId" value={customerId} />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-lg font-bold">Items</legend>
        {items.map((item, index) => (
          <div
            key={item.key}
            className="grid grid-cols-[1fr_5rem_6rem_auto] items-end gap-2 sm:grid-cols-[1fr_6rem_8rem_7rem_auto]"
          >
            <Input
              label={`Item ${index + 1}`}
              name="itemName"
              value={item.name}
              onChange={(e) => update(item.key, { name: e.target.value })}
              autoComplete="off"
              placeholder="Rice"
            />
            <Input
              label="Qty"
              name="itemQuantity"
              inputMode="decimal"
              value={item.quantity}
              onChange={(e) => update(item.key, { quantity: e.target.value })}
            />
            <Input
              label="Rate (₹)"
              name="itemRate"
              inputMode="decimal"
              value={item.rate}
              onChange={(e) => update(item.key, { rate: e.target.value })}
            />
            <p className="hidden min-h-12 items-center justify-end font-semibold tabular-nums sm:flex">
              {totals[index] !== null ? formatRupees(totals[index]) : ""}
            </p>
            <button
              type="button"
              aria-label={`Remove item ${index + 1}`}
              disabled={items.length === 1}
              onClick={() =>
                setItems((rows) => rows.filter((r) => r.key !== item.key))
              }
              className="min-h-12 min-w-12 rounded-lg border-2 border-mist text-xl hover:bg-mist-soft disabled:opacity-40"
            >
              ×
            </button>
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          className="self-start"
          onClick={() => setItems((rows) => [...rows, emptyRow()])}
        >
          Add item
        </Button>
      </fieldset>

      {hasItems ? (
        <p className="text-2xl font-extrabold tabular-nums">
          Total {formatRupees(itemsTotal)}
        </p>
      ) : (
        <Input
          label="Bill amount (₹), if you skip the items"
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={saved.amount}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Bill date"
          name="date"
          type="date"
          max={today}
          value={billDate}
          onChange={(e) => setBillDate(e.target.value)}
          required
        />
        <div className="flex flex-col gap-2">
          <Input
            label="Due date (optional)"
            name="dueDate"
            type="date"
            min={billDate}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <div className="flex flex-wrap gap-2" aria-label="Quick due dates">
            {DUE_IN_DAYS.map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setDueDate(daysAfter(billDate, days))}
                className="min-h-10 rounded-full border-2 border-mist px-3 text-sm font-semibold hover:bg-mist-soft"
              >
                In {days} days
              </button>
            ))}
          </div>
        </div>
      </div>

      <Input
        label="Note (optional)"
        name="note"
        maxLength={200}
        autoComplete="off"
        defaultValue={saved.note}
      />
      <CustomFields columns={columns} saved={saved} />

      <Button type="submit" disabled={pending}>
        {pending ? "Please wait" : "Save bill"}
      </Button>
    </form>
  );
}
