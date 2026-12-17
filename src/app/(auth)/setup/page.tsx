import { redirect } from "next/navigation";
import { ShopForm } from "@/components/features/auth/ShopForm";
import { getCurrentBusiness, requireUser } from "@/lib/current-user";

export default async function SetupPage() {
  await requireUser();
  if (await getCurrentBusiness()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-2 text-3xl font-extrabold tracking-tight">
        Name your shop
      </h1>
      <p className="mb-6 text-ink/80">
        This is how your ledger will be titled.
      </p>
      <ShopForm />
    </>
  );
}
