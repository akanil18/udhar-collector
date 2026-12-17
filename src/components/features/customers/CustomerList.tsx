import Link from "next/link";
import { formatMobile } from "@/lib/format-mobile";
import { formatRupees } from "@/lib/format-rupees";
import type { CustomerWithBalance } from "@/services/customerOverview";

function dueLabel(duePaise: number) {
  if (duePaise > 0)
    return { text: `Due ${formatRupees(duePaise)}`, tone: "text-due-text" };
  if (duePaise < 0)
    return {
      text: `Advance ${formatRupees(-duePaise)}`,
      tone: "text-brand-dark",
    };
  return { text: "Settled", tone: "text-ink/60" };
}

export function CustomerList({
  customers,
}: {
  customers: CustomerWithBalance[];
}) {
  return (
    <ul className="divide-y divide-mist rounded-2xl border border-mist bg-white">
      {customers.map((customer) => {
        const due = dueLabel(customer.duePaise);
        return (
          <li key={customer.id}>
            <Link
              href={`/customers/${customer.id}`}
              className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-mist-soft"
            >
              <span className="flex flex-col">
                <span className="text-lg font-semibold">{customer.name}</span>
                <span className="tabular-nums text-ink/70">
                  {formatMobile(customer.mobile)}
                </span>
              </span>
              <span className="flex flex-col items-end">
                <span className={`font-bold tabular-nums ${due.tone}`}>
                  {due.text}
                </span>
                {customer.overduePaise > 0 && (
                  <span className="text-sm font-semibold text-due-text">
                    {formatRupees(customer.overduePaise)} overdue
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
