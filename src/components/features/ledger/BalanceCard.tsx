import type { LedgerSummary } from "@/domain/ledger/LedgerCalculator";
import { formatDate } from "@/lib/format-date";
import { formatRupees } from "@/lib/format-rupees";

function headline(duePaise: number) {
  if (duePaise > 0) return { label: "Due", amount: formatRupees(duePaise) };
  if (duePaise < 0)
    return { label: "Paid in advance", amount: formatRupees(-duePaise) };
  return { label: "All settled", amount: formatRupees(0) };
}

export function BalanceCard({ summary }: { summary: LedgerSummary }) {
  const { label, amount } = headline(summary.duePaise);
  const owes = summary.duePaise > 0;

  return (
    <section
      aria-label="Balance"
      className="flex flex-col gap-2 rounded-2xl border border-mist bg-white p-6"
    >
      <p className="text-sm font-semibold text-ink/70">{label}</p>
      <p
        data-testid="due-amount"
        className={`text-4xl font-extrabold tabular-nums ${owes ? "text-due-text" : "text-brand-dark"}`}
      >
        {amount}
      </p>
      {summary.overduePaise > 0 && summary.oldestOverdueDate && (
        <p className="font-semibold text-due-text">
          {formatRupees(summary.overduePaise)} overdue since{" "}
          {formatDate(summary.oldestOverdueDate)}
        </p>
      )}
      <p className="text-sm text-ink/70">
        Billed {formatRupees(summary.billedPaise)}, paid{" "}
        {formatRupees(summary.paidPaise)}
      </p>
    </section>
  );
}
