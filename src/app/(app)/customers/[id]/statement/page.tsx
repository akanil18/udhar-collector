import Link from "next/link";
import { entryDetails } from "@/components/features/ledger/entry-text";
import { Container } from "@/components/ui/Container";
import { PrintButton } from "@/components/ui/PrintButton";
import { formatDate } from "@/lib/format-date";
import { formatMobile } from "@/lib/format-mobile";
import { formatRupees } from "@/lib/format-rupees";
import { loadSheet } from "../load-sheet";

const cell = "border-b border-mist px-2 py-2 align-top";
const money = `${cell} text-right tabular-nums`;

export default async function StatementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { business, sheet, today } = await loadSheet(id);
  const { customer, summary } = sheet;
  const rows = sheet.rows.filter((row) => row.entry.cancelledAt === null);

  return (
    <main>
      <Container className="flex max-w-3xl flex-col gap-6 py-8 print:py-0">
        <div className="flex items-center justify-between gap-4 print:hidden">
          <Link
            href={`/customers/${customer.id}`}
            className="font-semibold text-brand underline"
          >
            Back to {customer.name}
          </Link>
          <PrintButton label="Print or save as PDF" />
        </div>

        <header className="flex flex-col gap-1">
          <p className="text-xl font-extrabold">{business.name.value}</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Statement for {customer.name}
          </h1>
          <p className="text-ink/70">
            Mobile {formatMobile(customer.mobile)}. Made on {formatDate(today)}.
          </p>
        </header>

        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              <th scope="col" className={cell}>
                Date
              </th>
              <th scope="col" className={cell}>
                Details
              </th>
              <th scope="col" className={`${cell} text-right`}>
                Bill
              </th>
              <th scope="col" className={`${cell} text-right`}>
                Payment
              </th>
              <th scope="col" className={`${cell} text-right`}>
                Balance
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ entry, balancePaise }) => (
              <tr key={entry.id}>
                <td className={`${cell} whitespace-nowrap`}>
                  {formatDate(entry.entryDate)}
                </td>
                <td className={cell}>{entryDetails(entry)}</td>
                <td className={money}>
                  {entry.kind === "bill" ? formatRupees(entry.amountPaise) : ""}
                </td>
                <td className={money}>
                  {entry.kind === "payment"
                    ? formatRupees(entry.amountPaise)
                    : ""}
                </td>
                <td className={money}>{formatRupees(balancePaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto grid grid-cols-2 gap-x-6 gap-y-1 text-right">
          <dt>Total billed</dt>
          <dd className="tabular-nums">{formatRupees(summary.billedPaise)}</dd>
          <dt>Total paid</dt>
          <dd className="tabular-nums">{formatRupees(summary.paidPaise)}</dd>
          <dt className="text-lg font-extrabold">Balance due</dt>
          <dd className="text-lg font-extrabold tabular-nums">
            {formatRupees(summary.duePaise)}
          </dd>
        </dl>
      </Container>
    </main>
  );
}
