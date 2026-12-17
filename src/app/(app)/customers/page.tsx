import { CustomerList } from "@/components/features/customers/CustomerList";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { getServices } from "@/composition";
import { requireBusiness } from "@/lib/current-user";
import { customerOverview } from "@/services/customerOverview";

type SearchParams = { q?: string; show?: string; sort?: string };

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q = "", show = "all", sort = "name" } = await searchParams;
  const business = await requireBusiness();
  const services = getServices();
  const [customers, summaries] = await Promise.all([
    services.customers.list(business.id, q),
    services.ledger.customerSummaries(business.id),
  ]);
  const rows = customerOverview(customers, summaries, {
    owingOnly: show === "owing",
    sort: sort === "due" ? "due" : "name",
  });

  return (
    <main>
      <Container className="flex flex-col gap-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight">Customers</h1>
          <ButtonLink href="/customers/new">Add customer</ButtonLink>
        </div>

        <form
          action="/customers"
          role="search"
          className="flex flex-wrap gap-3"
        >
          <input
            type="search"
            name="q"
            defaultValue={q}
            aria-label="Search customers"
            placeholder="Search by name or mobile"
            className="min-h-12 min-w-56 flex-1 rounded-lg border-2 border-mist bg-white px-4 text-base"
          />
          <select
            name="show"
            defaultValue={show}
            aria-label="Which customers"
            className="min-h-12 rounded-lg border-2 border-mist bg-white px-3"
          >
            <option value="all">All customers</option>
            <option value="owing">Only those who owe</option>
          </select>
          <select
            name="sort"
            defaultValue={sort}
            aria-label="Sort by"
            className="min-h-12 rounded-lg border-2 border-mist bg-white px-3"
          >
            <option value="name">Sort by name</option>
            <option value="due">Highest due first</option>
          </select>
          <button
            type="submit"
            className="min-h-12 rounded-lg border-2 border-ink/20 px-5 font-semibold hover:bg-mist-soft"
          >
            Search
          </button>
        </form>

        {rows.length > 0 ? (
          <CustomerList customers={rows} />
        ) : (
          <p className="text-xl text-ink/80">
            {q ? `No customers match "${q}".` : "No customers to show."}
          </p>
        )}
      </Container>
    </main>
  );
}
