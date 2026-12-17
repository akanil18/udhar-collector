import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { getServices } from "@/composition";
import { getCurrentBusiness } from "@/lib/current-user";

export default async function DashboardPage() {
  const business = await getCurrentBusiness();
  const customers = business
    ? await getServices().customers.list(business.id)
    : [];

  return (
    <main>
      <Container className="flex flex-col items-start gap-4 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">
          {business?.name.value}
        </h1>
        {customers.length === 0 ? (
          <>
            <p className="text-xl text-ink/80">No customers yet.</p>
            <ButtonLink href="/customers/new">
              Add your first customer
            </ButtonLink>
          </>
        ) : (
          <>
            <p className="text-xl text-ink/80">
              {customers.length}{" "}
              {customers.length === 1 ? "customer" : "customers"}
            </p>
            <ButtonLink href="/customers" variant="secondary">
              View customers
            </ButtonLink>
          </>
        )}
      </Container>
    </main>
  );
}
