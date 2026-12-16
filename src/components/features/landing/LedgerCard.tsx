import { formatRupees } from "@/lib/format-rupees";

export type LedgerEntry = {
  date: string;
  items: string;
  amountPaise: number;
};

type LedgerCardProps = {
  customerName: string;
  entries: LedgerEntry[];
};

export function LedgerCard({ customerName, entries }: LedgerCardProps) {
  const duePaise = entries.reduce((sum, e) => sum + e.amountPaise, 0);

  return (
    <article
      aria-label={`Ledger for ${customerName}`}
      className="rounded-2xl border border-mist bg-white p-6 shadow-sm sm:p-8"
    >
      <h3 className="text-lg font-semibold">{customerName}</h3>
      <ul className="mt-4 divide-y divide-dashed divide-mist">
        {entries.map((entry) => (
          <li
            key={entry.date}
            className="flex items-baseline justify-between gap-4 py-3"
          >
            <span className="w-16 shrink-0 text-sm text-ink/70">
              {entry.date}
            </span>
            <span className="flex-1">{entry.items}</span>
            <span className="tabular-nums">
              {formatRupees(entry.amountPaise)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t-2 border-ink pt-4">
        <span className="font-semibold">Due</span>
        <span className="text-3xl font-extrabold tabular-nums text-due">
          {formatRupees(duePaise)}
        </span>
      </div>
    </article>
  );
}
