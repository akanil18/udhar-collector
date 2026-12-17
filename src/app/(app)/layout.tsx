import { redirect } from "next/navigation";
import { AppHeader } from "@/components/features/app/AppHeader";
import { getCurrentBusiness, requireUser } from "@/lib/current-user";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  const business = await getCurrentBusiness();
  if (!business) redirect("/setup");

  return (
    <>
      <AppHeader shopName={business.name.value} />
      {children}
    </>
  );
}
