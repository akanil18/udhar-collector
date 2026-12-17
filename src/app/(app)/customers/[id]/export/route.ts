import { getServices } from "@/composition";
import { CustomerNotFoundError } from "@/domain/customer/errors";
import { statementTable } from "@/components/features/ledger/statement-rows";
import { toCsv } from "@/lib/csv";
import { getCurrentBusiness } from "@/lib/current-user";

const fileName = (name: string) =>
  `${
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "customer"
  }-ledger.csv`;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const business = await getCurrentBusiness();
  if (!business) return new Response("Please log in.", { status: 401 });
  const { id } = await params;

  try {
    const sheet = await getServices().ledger.sheet(business.id, id);
    const csv = toCsv(statementTable(sheet.columns, sheet.rows));
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName(sheet.customer.name)}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof CustomerNotFoundError) {
      return new Response("Not found.", { status: 404 });
    }
    throw error;
  }
}
