"use client";

import { useActionState, useState } from "react";
import { addRow } from "@/app/(app)/customers/[id]/actions";
import { FormError } from "@/components/features/auth/FormError";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import { PAYMENT_MODES } from "@/domain/ledger/LedgerEntry";
import { CustomFields } from "./CustomFields";
import { PAYMENT_MODE_LABELS } from "./entry-text";

type AddRowFormProps = {
  customerId: string;
  columns: LedgerColumn[];
  today: string;
};

const KINDS = [
  { value: "bill", label: "Bill (customer owes)" },
  { value: "payment", label: "Payment (customer paid)" },
] as const;

const MODES = PAYMENT_MODES.map((mode) => ({
  value: mode,
  label: PAYMENT_MODE_LABELS[mode],
}));

/** A quick, spreadsheet-like row: type, date, amount, note and extra columns. */
export function AddRowForm({ customerId, columns, today }: AddRowFormProps) {
  const [state, formAction, pending] = useActionState(addRow, {});
  const [kind, setKind] = useState("bill");
  const saved = state.values ?? {};

  return (
    <form
      action={formAction}
      aria-label="Add a row"
      className="flex flex-col gap-4 rounded-2xl border border-mist bg-white p-5"
    >
      <h3 className="text-lg font-bold">Add a row</h3>
      <FormError message={state.error} />
      <input type="hidden" name="customerId" value={customerId} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label="Type"
          name="kind"
          options={KINDS}
          value={kind}
          onChange={(event) => setKind(event.target.value)}
        />
        <Input
          label="Date"
          name="date"
          type="date"
          max={today}
          defaultValue={saved.date ?? today}
          required
        />
        <Input
          label="Amount (₹)"
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={saved.amount}
          required
        />
        {kind === "payment" ? (
          <Select label="Paid by" name="mode" options={MODES} />
        ) : (
          <Input label="Due date (optional)" name="dueDate" type="date" />
        )}
        <Input
          label="Note (optional)"
          name="note"
          maxLength={200}
          autoComplete="off"
          defaultValue={saved.note}
        />
        <CustomFields columns={columns} saved={saved} />
      </div>
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Please wait" : "Add row"}
      </Button>
    </form>
  );
}
