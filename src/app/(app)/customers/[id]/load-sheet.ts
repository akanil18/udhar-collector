import { notFound } from "next/navigation";
import { getServices } from "@/composition";
import { CustomerNotFoundError } from "@/domain/customer/errors";
import { requireBusiness } from "@/lib/current-user";

/** The shop and this customer's sheet, or a 404 for anyone else's customer. */
export async function loadSheet(customerId: string) {
  const business = await requireBusiness();
  const ledger = getServices().ledger;
  try {
    const sheet = await ledger.sheet(business.id, customerId);
    return { business, sheet, today: ledger.today().value };
  } catch (error) {
    if (error instanceof CustomerNotFoundError) notFound();
    throw error;
  }
}
