"use client";

import { useActionState } from "react";
import { FormError } from "@/components/features/auth/FormError";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { FormState } from "@/lib/form-state";

type CustomerFormProps = {
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  /** Present when editing an existing customer. */
  customer?: { id: string; name: string; mobile: string };
};

export function CustomerForm({
  action,
  submitLabel,
  customer,
}: CustomerFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const saved = state.values ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FormError message={state.error} />
      {customer && <input type="hidden" name="id" value={customer.id} />}
      <Input
        label="Customer name"
        name="name"
        autoComplete="off"
        defaultValue={saved.name ?? customer?.name}
        required
      />
      <Input
        label="Mobile number"
        name="mobile"
        type="tel"
        inputMode="numeric"
        autoComplete="off"
        defaultValue={saved.mobile ?? customer?.mobile}
        required
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Please wait" : submitLabel}
      </Button>
    </form>
  );
}
