"use client";

import { useActionState } from "react";
import { cancelEntry } from "@/app/(app)/customers/[id]/actions";
import { FormError } from "@/components/features/auth/FormError";

type CancelEntryFormProps = { customerId: string; entryId: string };

export function CancelEntryForm({ customerId, entryId }: CancelEntryFormProps) {
  const [state, formAction, pending] = useActionState(cancelEntry, {});

  return (
    <details className="text-sm">
      <summary className="cursor-pointer rounded px-2 py-1 font-semibold text-brand-dark hover:bg-mist-soft">
        Cancel
      </summary>
      <form action={formAction} className="mt-2 flex w-56 flex-col gap-2">
        <FormError message={state.error} />
        <input type="hidden" name="customerId" value={customerId} />
        <input type="hidden" name="entryId" value={entryId} />
        <label className="flex flex-col gap-1 font-semibold">
          Why cancel this entry?
          <input
            name="reason"
            required
            maxLength={200}
            className="min-h-10 rounded-lg border-2 border-mist px-3 font-normal"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="min-h-10 rounded-lg bg-due-text px-3 font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Please wait" : "Cancel entry"}
        </button>
      </form>
    </details>
  );
}
