import Link from "next/link";
import { BillForm } from "@/components/features/ledger/BillForm";
import { Container } from "@/components/ui/Container";
import { loadSheet } from "../load-sheet";

export default async function NewBillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { sheet, today } = await loadSheet(id);

  return (
    <main>
      <Container className="max-w-2xl py-10">
        <Link
          href={`/customers/${sheet.customer.id}`}
          className="font-semibold text-brand underline"
        >
          Back to {sheet.customer.name}
        </Link>
        <h1 className="mb-6 mt-4 text-3xl font-extrabold tracking-tight">
          New bill for {sheet.customer.name}
        </h1>
        <BillForm
          customerId={sheet.customer.id}
          columns={sheet.columns}
          today={today}
        />
      </Container>
    </main>
  );
}
