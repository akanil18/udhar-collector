import { Container } from "@/components/ui/Container";
import { getCurrentBusiness } from "@/lib/current-user";

export default async function DashboardPage() {
  const business = await getCurrentBusiness();

  return (
    <main>
      <Container className="py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">
          {business?.name.value}
        </h1>
        <p className="mt-4 text-xl text-ink/80">No customers yet.</p>
      </Container>
    </main>
  );
}
