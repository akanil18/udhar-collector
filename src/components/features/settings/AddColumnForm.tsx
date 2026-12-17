"use client";

import { useActionState } from "react";
import { addColumn } from "@/app/(app)/settings/columns/actions";
import { FormError } from "@/components/features/auth/FormError";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { COLUMN_TYPES } from "@/domain/ledger/ColumnType";

const TYPE_OPTIONS = COLUMN_TYPES.map((type) => ({
  value: type.id,
  label: type.label,
}));

export function AddColumnForm() {
  const [state, formAction, pending] = useActionState(addColumn, {});

  return (
    <form
      action={formAction}
      aria-label="Add a column"
      className="flex flex-col gap-4 rounded-2xl border border-mist bg-white p-5"
    >
      <h2 className="text-lg font-bold">Add a column</h2>
      <FormError message={state.error} />
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <Input
          label="Column name"
          name="name"
          maxLength={30}
          placeholder="Bill no, Vehicle, Delivered on"
          autoComplete="off"
          required
        />
        <Select label="Kind of value" name="type" options={TYPE_OPTIONS} />
      </div>
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Please wait" : "Add column"}
      </Button>
    </form>
  );
}
