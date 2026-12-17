"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthTotals } from "@/domain/reports/ShopOverview";
import { formatMonth } from "@/lib/format-date";
import { formatRupees } from "@/lib/format-rupees";

const compact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function MonthlyChart({ months }: { months: MonthTotals[] }) {
  const data = months.map((m) => ({
    month: formatMonth(m.month),
    Billed: m.billedPaise / 100,
    Collected: m.collectedPaise / 100,
  }));

  return (
    <div className="h-72 w-full" aria-hidden="true">
      <ResponsiveContainer>
        <BarChart
          data={data}
          barGap={2}
          margin={{ left: 8, right: 8 }}
          accessibilityLayer={false}
        >
          <CartesianGrid vertical={false} stroke="var(--color-mist-soft)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tickFormatter={(value: number) => `₹${compact.format(value)}`}
          />
          <Tooltip
            cursor={{ fill: "var(--color-mist-soft)" }}
            formatter={(value) => formatRupees(Math.round(Number(value) * 100))}
          />
          <Legend iconType="circle" />
          <Bar
            dataKey="Billed"
            fill="var(--color-chart-billed)"
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="Collected"
            fill="var(--color-chart-collected)"
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
