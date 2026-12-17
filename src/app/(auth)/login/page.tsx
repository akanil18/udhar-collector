import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/features/auth/LoginForm";
import { getCurrentUser } from "@/lib/current-user";

export default async function LogInPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Log in</h1>
      <LoginForm />
      <p className="mt-6">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-brand underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
