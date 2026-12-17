"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getServices } from "@/composition";
import { toErrorMessage } from "@/lib/action-error";
import { requireUser } from "@/lib/current-user";
import {
  clearSessionCookie,
  readSessionCookie,
  setSessionCookie,
} from "@/lib/session-cookie";

export type FormState = { error?: string };

const credentialsSchema = z.object({ email: z.string(), password: z.string() });
const shopSchema = z.object({ name: z.string() });

async function startSession(email: string, password: string) {
  const { token, expiresAt } = await getServices().auth.login(email, password);
  await setSessionCookie(token, expiresAt);
}

export async function signUp(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const input = credentialsSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return { error: "Enter your email and password." };

  try {
    await getServices().auth.register(input.data.email, input.data.password);
    await startSession(input.data.email, input.data.password);
  } catch (error) {
    return { error: toErrorMessage(error) };
  }
  redirect("/setup");
}

export async function logIn(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const input = credentialsSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return { error: "Enter your email and password." };

  try {
    await startSession(input.data.email, input.data.password);
  } catch (error) {
    return { error: toErrorMessage(error) };
  }
  redirect("/dashboard");
}

export async function logOut(): Promise<void> {
  const token = await readSessionCookie();
  if (token) await getServices().auth.logout(token);
  await clearSessionCookie();
  redirect("/");
}

export async function setUpShop(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const input = shopSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return { error: "Enter your shop name." };

  try {
    await getServices().business.setUp(user.id, input.data.name);
  } catch (error) {
    return { error: toErrorMessage(error) };
  }
  redirect("/dashboard");
}
