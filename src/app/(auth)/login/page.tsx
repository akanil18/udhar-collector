import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/features/auth/AuthForm";
import { getCurrentUser } from "@/lib/current-user";
import { logIn } from "../actions";

export default async function LogInPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Log in</h1>
      <AuthForm action={logIn} submitLabel="Log in" />
      <p className="mt-6">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-brand underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
