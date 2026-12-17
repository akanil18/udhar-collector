import { redirect } from "next/navigation";
import { displayName } from "@/domain/auth/User";
import { AppHeader } from "@/components/features/app/AppHeader";
import { getCurrentBusiness, requireUser } from "@/lib/current-user";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const business = await getCurrentBusiness();
  if (!business) redirect("/setup");

  return (
    <>
      <AppHeader shopName={business.name.value} ownerName={displayName(user)} />
      {children}
    </>
  );
}
