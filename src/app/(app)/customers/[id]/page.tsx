import Link from "next/link";
import { AddRowForm } from "@/components/features/ledger/AddRowForm";
import { BalanceCard } from "@/components/features/ledger/BalanceCard";
import { LedgerSheet } from "@/components/features/ledger/LedgerSheet";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { formatMobile } from "@/lib/format-mobile";
import { whatsappReminderLink } from "@/lib/whatsapp";
import { loadSheet } from "./load-sheet";

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { business, sheet, today } = await loadSheet(id);
  const { customer, summary } = sheet;
  const base = `/customers/${customer.id}`;

  return (
    <main>
      <Container className="flex flex-col gap-6 py-8">
        <Link href="/customers" className="font-semibold text-brand underline">
          All customers
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {customer.name}
            </h1>
            <p className="tabular-nums text-ink/70">
              {formatMobile(customer.mobile)}
            </p>
          </div>
          <Link
            href={`${base}/edit`}
            className="font-semibold text-brand underline"
          >
            Edit details
          </Link>
        </div>

        <BalanceCard summary={summary} />

        <nav aria-label="Customer actions" className="flex flex-wrap gap-3">
          <ButtonLink href={`${base}/bill`}>Add bill</ButtonLink>
          <ButtonLink href={`${base}/payment`} variant="secondary">
            Record payment
          </ButtonLink>
          {summary.duePaise > 0 && (
            <a
              href={whatsappReminderLink({
                mobile: customer.mobile,
                customerName: customer.name,
                shopName: business.name.value,
                duePaise: summary.duePaise,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center rounded-lg border-2 border-ink/20 px-6 font-semibold hover:bg-mist-soft"
            >
              Remind on WhatsApp
            </a>
          )}
          <ButtonLink href={`${base}/statement`} variant="secondary">
            Statement
          </ButtonLink>
          <a
            href={`${base}/export`}
            className="inline-flex min-h-12 items-center rounded-lg border-2 border-ink/20 px-6 font-semibold hover:bg-mist-soft"
          >
            Download CSV
          </a>
        </nav>

        <section className="flex flex-col gap-4" aria-labelledby="sheet-title">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="sheet-title" className="text-2xl font-bold">
              Sheet
            </h2>
            <Link
              href="/settings/columns"
              className="font-semibold text-brand underline"
            >
              Add or edit columns
            </Link>
          </div>
          <AddRowForm
            key={sheet.rows.length}
            customerId={customer.id}
            columns={sheet.columns}
            today={today}
          />
          <LedgerSheet
            customerId={customer.id}
            columns={sheet.columns}
            rows={sheet.rows}
          />
        </section>
      </Container>
    </main>
  );
}
