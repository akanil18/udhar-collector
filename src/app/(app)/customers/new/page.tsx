import { CustomerForm } from "@/components/features/customers/CustomerForm";
import { Container } from "@/components/ui/Container";
import { createCustomer } from "../actions";

export default function NewCustomerPage() {
  return (
    <main>
      <Container className="max-w-xl py-10">
        <h1 className="mb-6 text-3xl font-extrabold tracking-tight">
          Add customer
        </h1>
        <CustomerForm action={createCustomer} submitLabel="Add customer" />
      </Container>
    </main>
  );
}
