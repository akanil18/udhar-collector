import { AddColumnForm } from "@/components/features/settings/AddColumnForm";
import { ColumnRow } from "@/components/features/settings/ColumnRow";
import { Container } from "@/components/ui/Container";
import { getServices } from "@/composition";
import { requireBusiness } from "@/lib/current-user";
import { MAX_VISIBLE_COLUMNS } from "@/services/LedgerColumnService";

export default async function ColumnsPage() {
  const business = await requireBusiness();
  const columns = await getServices().columns.list(business.id);

  return (
    <main>
      <Container className="flex max-w-3xl flex-col gap-6 py-10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Sheet columns
          </h1>
          <p className="mt-2 text-lg text-ink/80">
            Date, bill, payment and balance are always there. Add your own
            columns for anything else you want to note on every row. Up to{" "}
            {MAX_VISIBLE_COLUMNS} can be shown. Hiding a column keeps what you
            wrote in it.
          </p>
        </div>

        <AddColumnForm />

        {columns.length > 0 ? (
          <ul
            aria-label="Your columns"
            className="divide-y divide-mist rounded-2xl border border-mist bg-white"
          >
            {columns.map((column, index) => (
              <ColumnRow
                key={column.id}
                column={column}
                first={index === 0}
                last={index === columns.length - 1}
              />
            ))}
          </ul>
        ) : (
          <p className="text-ink/80">You have not added any columns yet.</p>
        )}
      </Container>
    </main>
  );
}
