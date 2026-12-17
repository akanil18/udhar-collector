import Link from "next/link";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/features/auth/SignUpForm";
import { getCurrentUser } from "@/lib/current-user";

export default async function SignUpPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-2 text-3xl font-extrabold tracking-tight">
        Create your account
      </h1>
      <p className="mb-6 text-ink/80">
        Tell us about you and your shop. It takes about a minute.
      </p>
      <SignUpForm />
      <p className="mt-6">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand underline">
          Log in
        </Link>
      </p>
    </>
  );
}
