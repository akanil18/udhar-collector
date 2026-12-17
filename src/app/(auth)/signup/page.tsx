import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/features/auth/AuthForm";
import { getCurrentUser } from "@/lib/current-user";
import { signUp } from "../actions";

export default async function SignUpPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">
        Create your account
      </h1>
      <AuthForm action={signUp} submitLabel="Create account" isNewAccount />
      <p className="mt-6">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand underline">
          Log in
        </Link>
      </p>
    </>
  );
}
