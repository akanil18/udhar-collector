import { cache } from "react";
import { redirect } from "next/navigation";
import { getServices } from "@/composition";
import { readSessionCookie } from "./session-cookie";

/** The logged-in user for this request, or null. Checked against the database. */
export const getCurrentUser = cache(async () => {
  const token = await readSessionCookie();
  if (!token) return null;
  return getServices().auth.authenticate(token);
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export const getCurrentBusiness = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;
  return getServices().business.findForOwner(user.id);
});
