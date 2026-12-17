import Link from "next/link";
import type { CustomerDue } from "@/domain/reports/ShopOverview";
import { formatRupees } from "@/lib/format-rupees";

type TopDuesProps = { dues: CustomerDue[]; names: Map<string, string> };

export function TopDues({ dues, names }: TopDuesProps) {
  if (dues.length === 0) {
    return <p className="text-ink/80">Nobody owes you money right now.</p>;
  }
  return (
    <ol className="divide-y divide-mist rounded-2xl border border-mist bg-white">
      {dues.map((due) => (
        <li key={due.customerId}>
          <Link
            href={`/customers/${due.customerId}`}
            className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-mist-soft"
          >
            <span className="font-semibold">{names.get(due.customerId)}</span>
            <span className="flex flex-col items-end">
              <span className="font-bold tabular-nums text-due-text">
                {formatRupees(due.duePaise)}
              </span>
              {due.overduePaise > 0 && (
                <span className="text-sm font-semibold text-due-text">
                  {formatRupees(due.overduePaise)} overdue
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
