import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/components/features/customers/CustomerForm";
import { Container } from "@/components/ui/Container";
import { getServices } from "@/composition";
import { CustomerNotFoundError } from "@/domain/customer/errors";
import { getCurrentBusiness } from "@/lib/current-user";
import { updateCustomer } from "../actions";

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const business = await getCurrentBusiness();
  if (!business) notFound();

  const customer = await getServices()
    .customers.get(business.id, id)
    .catch((error: unknown) => {
      if (error instanceof CustomerNotFoundError) return null;
      throw error;
    });
  if (!customer) notFound();

  return (
    <main>
      <Container className="max-w-xl py-10">
        <Link href="/customers" className="font-semibold text-brand underline">
          All customers
        </Link>
        <h1 className="mb-6 mt-4 text-3xl font-extrabold tracking-tight">
          {customer.name}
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
