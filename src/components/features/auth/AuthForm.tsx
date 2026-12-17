"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { FormState } from "@/app/(auth)/actions";
import { FormError } from "./FormError";

type AuthFormProps = {
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  isNewAccount?: boolean;
};

export function AuthForm({ action, submitLabel, isNewAccount }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FormError message={state.error} />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <Input
        label={isNewAccount ? "Password (8 or more characters)" : "Password"}
        name="password"
        type="password"
        autoComplete={isNewAccount ? "new-password" : "current-password"}
        required
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Please wait" : submitLabel}
      </Button>
    </form>
  );
}
