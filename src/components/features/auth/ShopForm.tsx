"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { setUpShop } from "@/app/(auth)/actions";
import { FormError } from "./FormError";

export function ShopForm() {
  const [state, formAction, pending] = useActionState(setUpShop, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FormError message={state.error} />
      <Input
        label="Shop name"
        name="name"
        autoComplete="organization"
        required
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Please wait" : "Open my ledger"}
      </Button>
    </form>
  );
}
