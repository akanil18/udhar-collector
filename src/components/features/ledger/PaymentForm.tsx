"use client";

import { useActionState, useState } from "react";
import { addPayment } from "@/app/(app)/customers/[id]/actions";
import { FormError } from "@/components/features/auth/FormError";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { LedgerColumn } from "@/domain/ledger/LedgerColumn";
import { PAYMENT_MODES } from "@/domain/ledger/LedgerEntry";
import { formatRupees } from "@/lib/format-rupees";
import { CustomFields } from "./CustomFields";
import { PAYMENT_MODE_LABELS } from "./entry-text";

type PaymentFormProps = {
  customerId: string;
  columns: LedgerColumn[];
  today: string;
  duePaise: number;
};

const toRupeesText = (paise: number) =>
  (paise / 100).toFixed(paise % 100 === 0 ? 0 : 2);

export function PaymentForm({
  customerId,
  columns,
  today,
  duePaise,
}: PaymentFormProps) {
  const [state, formAction, pending] = useActionState(addPayment, {});
  const saved = state.values ?? {};
  const [amount, setAmount] = useState(saved.amount ?? "");

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <FormError message={state.error} />
      <input type="hidden" name="customerId" value={customerId} />

      <div className="flex flex-col gap-2">
        <Input
          label="Amount received (₹)"
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        {duePaise > 0 && (
          <button
            type="button"
            onClick={() => setAmount(toRupeesText(duePaise))}
            className="min-h-10 self-start rounded-full border-2 border-mist px-3 text-sm font-semibold hover:bg-mist-soft"
          >
            Full due {formatRupees(duePaise)}
          </button>
        )}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold">Paid by</legend>
        <div className="flex flex-wrap gap-2">
          {PAYMENT_MODES.map((mode) => (
            <label
              key={mode}
              className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border-2 border-mist px-4 font-semibold has-[:checked]:border-brand has-[:checked]:bg-mist-soft"
            >
              <input
                type="radio"
                name="mode"
                value={mode}
                defaultChecked={(saved.mode ?? "cash") === mode}
                className="accent-brand"
              />
              {PAYMENT_MODE_LABELS[mode]}
            </label>
          ))}
        </div>
      </fieldset>

      <Input
        label="Date"
        name="date"
        type="date"
        max={today}
        defaultValue={saved.date ?? today}
        required
      />
      <Input
        label="Note (optional)"
        name="note"
        maxLength={200}
        autoComplete="off"
        defaultValue={saved.note}
      />
      <CustomFields columns={columns} saved={saved} />

      <Button type="submit" disabled={pending}>
        {pending ? "Please wait" : "Save payment"}
      </Button>
    </form>
  );
}
