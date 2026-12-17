import Link from "next/link";
import type { Customer } from "@/domain/customer/Customer";
import { formatMobile } from "@/lib/format-mobile";

export function CustomerList({ customers }: { customers: Customer[] }) {
  return (
    <ul className="divide-y divide-mist rounded-2xl border border-mist bg-white">
      {customers.map((customer) => (
        <li key={customer.id}>
          <Link
            href={`/customers/${customer.id}`}
            className="flex items-baseline justify-between gap-4 px-5 py-4 hover:bg-mist-soft"
          >
            <span className="text-lg font-semibold">{customer.name}</span>
            <span className="tabular-nums text-ink/70">
              {formatMobile(customer.mobile)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
