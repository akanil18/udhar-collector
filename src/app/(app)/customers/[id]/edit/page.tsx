import Link from "next/link";
import { CustomerForm } from "@/components/features/customers/CustomerForm";
import { Container } from "@/components/ui/Container";
import { updateCustomer } from "../../actions";
import { loadSheet } from "../load-sheet";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { customer } = (await loadSheet(id)).sheet;

  return (
    <main>
      <Container className="max-w-xl py-10">
        <Link
          href={`/customers/${customer.id}`}
          className="font-semibold text-brand underline"
        >
          Back to {customer.name}
        </Link>
        <h1 className="mb-6 mt-4 text-3xl font-extrabold tracking-tight">
          Edit details
        </h1>
        <CustomerForm
          action={updateCustomer}
          submitLabel="Save changes"
          customer={customer}
        />
      </Container>
    </main>
  );
}
