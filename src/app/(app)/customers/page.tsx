import { CustomerList } from "@/components/features/customers/CustomerList";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { getServices } from "@/composition";
import { getCurrentBusiness } from "@/lib/current-user";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const business = await getCurrentBusiness();
  const customers = business
    ? await getServices().customers.list(business.id, q)
    : [];

  return (
    <main>
      <Container className="flex flex-col gap-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight">Customers</h1>
          <ButtonLink href="/customers/new">Add customer</ButtonLink>
        </div>

        <form action="/customers" role="search" className="flex gap-3">
          <input
            type="search"
            name="q"
            defaultValue={q}
            aria-label="Search customers"
            placeholder="Search by name or mobile"
            className="min-h-12 flex-1 rounded-lg border-2 border-mist bg-white px-4 text-base"
          />
          <button
            type="submit"
            className="min-h-12 rounded-lg border-2 border-ink/20 px-5 font-semibold hover:bg-mist-soft"
          >
            Search
          </button>
        </form>

        {customers.length > 0 ? (
          <CustomerList customers={customers} />
        ) : (
          <p className="text-xl text-ink/80">
            {q ? `No customers match "${q}".` : "No customers yet."}
          </p>
        )}
      </Container>
    </main>
  );
}
