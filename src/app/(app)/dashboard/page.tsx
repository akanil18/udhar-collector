import { MonthlyChart } from "@/components/features/dashboard/MonthlyChart";
import { MonthlyTable } from "@/components/features/dashboard/MonthlyTable";
import { RecentEntries } from "@/components/features/dashboard/RecentEntries";
import { StatTile } from "@/components/features/dashboard/StatTile";
import { TopDues } from "@/components/features/dashboard/TopDues";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { getServices } from "@/composition";
import { requireBusiness } from "@/lib/current-user";
import { formatDate } from "@/lib/format-date";
import { formatRupees } from "@/lib/format-rupees";

const people = (count: number) =>
  `${count} ${count === 1 ? "customer" : "customers"}`;

export default async function DashboardPage() {
  const business = await requireBusiness();
  const { overview, customerCount, names, today } =
    await getServices().dashboard.overview(business.id);

  return (
    <main>
      <Container className="flex flex-col gap-8 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {business.name.value}
            </h1>
            <p className="text-ink/70">{formatDate(today)}</p>
          </div>
          <ButtonLink href="/customers/new" variant="secondary">
            Add customer
          </ButtonLink>
        </div>

        {customerCount === 0 ? (
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-mist bg-white p-8">
            <p className="text-xl text-ink/80">No customers yet.</p>
            <ButtonLink href="/customers/new">
              Add your first customer
            </ButtonLink>
          </div>
        ) : (
          <>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatTile
                label="Customers owe you"
                value={formatRupees(overview.outstandingPaise)}
                detail={people(overview.customersOwing)}
                tone="due"
              />
              <StatTile
                label="Overdue"
                value={formatRupees(overview.overduePaise)}
                detail={people(overview.customersOverdue)}
                tone={overview.overduePaise > 0 ? "due" : "plain"}
              />
              <StatTile
                label="Collected this month"
                value={formatRupees(overview.collectedThisMonthPaise)}
              />
              <StatTile
                label="Given on credit this month"
                value={formatRupees(overview.billedThisMonthPaise)}
                detail={
                  overview.advancePaise > 0
                    ? `${formatRupees(overview.advancePaise)} paid in advance`
                    : undefined
                }
              />
            </dl>

            <section
              aria-labelledby="months-title"
              className="flex flex-col gap-4 rounded-2xl border border-mist bg-white p-5"
            >
              <h2 id="months-title" className="text-xl font-bold">
                Last 6 months
              </h2>
              <MonthlyChart months={overview.months} />
              <details>
                <summary className="cursor-pointer font-semibold text-brand-dark">
                  Show as a table
                </summary>
                <MonthlyTable months={overview.months} />
              </details>
            </section>

            <div className="grid gap-8 lg:grid-cols-2">
              <section
                aria-labelledby="top-title"
                className="flex flex-col gap-3"
              >
                <h2 id="top-title" className="text-xl font-bold">
                  Biggest dues
                </h2>
                <TopDues dues={overview.topDues} names={names} />
              </section>
              <section
                aria-labelledby="recent-title"
                className="flex flex-col gap-3"
              >
                <h2 id="recent-title" className="text-xl font-bold">
                  Recent activity
                </h2>
                <RecentEntries entries={overview.recent} names={names} />
              </section>
            </div>
          </>
        )}
      </Container>
    </main>
  );
}
