"use client";

import { useActionState } from "react";
import { logIn } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormError } from "./FormError";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(logIn, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FormError message={state.error} />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        required
      />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Please wait" : "Log in"}
      </Button>
    </form>
  );
}
