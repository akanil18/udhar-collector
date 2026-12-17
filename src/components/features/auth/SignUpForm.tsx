"use client";

import { useActionState } from "react";
import { signUp } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormError } from "./FormError";

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, {});
  const saved = state.values ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FormError message={state.error} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="First name"
          name="firstName"
          autoComplete="given-name"
          defaultValue={saved.firstName}
          required
        />
        <Input
          label="Last name"
          name="lastName"
          autoComplete="family-name"
          defaultValue={saved.lastName}
          required
        />
      </div>
      <Input
        label="Mobile number"
        name="mobile"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        defaultValue={saved.mobile}
        required
      />
      <Input
        label="Shop name"
        name="shopName"
        autoComplete="organization"
        defaultValue={saved.shopName}
        required
      />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={saved.email}
        required
      />
      <Input
        label="Password (8 or more characters)"
        name="password"
        type="password"
        autoComplete="new-password"
        required
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Please wait" : "Create account"}
      </Button>
    </form>
  );
}
