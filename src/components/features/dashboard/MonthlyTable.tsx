import type { MonthTotals } from "@/domain/reports/ShopOverview";
import { formatMonth } from "@/lib/format-date";
import { formatRupees } from "@/lib/format-rupees";

const cell = "px-3 py-2";

/** The chart's numbers as a table, for screen readers and exact values. */
export function MonthlyTable({ months }: { months: MonthTotals[] }) {
  return (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Billed and collected by month</caption>
      <thead>
        <tr className="border-b border-mist">
          <th scope="col" className={cell}>
            Month
          </th>
          <th scope="col" className={`${cell} text-right`}>
            Billed
          </th>
          <th scope="col" className={`${cell} text-right`}>
            Collected
          </th>
        </tr>
      </thead>
      <tbody>
        {months.map((m) => (
          <tr key={m.month} className="border-b border-mist-soft">
            <th scope="row" className={`${cell} font-normal`}>
              {formatMonth(m.month)}
            </th>
            <td className={`${cell} text-right tabular-nums`}>
              {formatRupees(m.billedPaise)}
            </td>
            <td className={`${cell} text-right tabular-nums`}>
              {formatRupees(m.collectedPaise)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
