"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getServices } from "@/composition";
import { toErrorMessage } from "@/lib/action-error";
import { requireBusiness } from "@/lib/current-user";
import { textValues, type FormState } from "@/lib/form-state";

const CUSTOM_PREFIX = "custom:";

const text = z.string().max(500).default("");
const billSchema = z.object({
  customerId: z.string().min(1),
  date: text,
  dueDate: text,
  amount: text,
  note: text,
});
const paymentSchema = z.object({
  customerId: z.string().min(1),
  date: text,
  amount: text,
  mode: text,
  note: text,
});
const cancelSchema = z.object({
  customerId: z.string().min(1),
  entryId: z.string().min(1),
  reason: text,
});

function customValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (key.startsWith(CUSTOM_PREFIX) && typeof value === "string") {
      values[key.slice(CUSTOM_PREFIX.length)] = value;
    }
  }
  return values;
}

function itemValues(formData: FormData) {
  const strings = (key: string) =>
    formData.getAll(key).map((v) => (typeof v === "string" ? v : ""));
  const names = strings("itemName");
  const quantities = strings("itemQuantity");
  const rates = strings("itemRate");
  return names.map((name, i) => ({
    name,
    quantity: quantities[i] ?? "",
    rate: rates[i] ?? "",
  }));
}

const invalid = (values: Record<string, string>): FormState => ({
  error: "Some details are missing. Please check the form.",
  values,
});

export async function addBill(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const shop = await requireBusiness();
  const values = textValues(formData);
  const input = billSchema.safeParse(values);
  if (!input.success) return invalid(values);

  const { customerId, ...bill } = input.data;
  try {
    await getServices().ledger.addBill(shop.id, customerId, {
      ...bill,
      items: itemValues(formData),
      custom: customValues(formData),
    });
  } catch (error) {
    return { error: toErrorMessage(error), values };
  }
  redirect(`/customers/${customerId}`);
}

export async function addPayment(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const shop = await requireBusiness();
  const values = textValues(formData);
  const input = paymentSchema.safeParse(values);
  if (!input.success) return invalid(values);

  const { customerId, ...payment } = input.data;
  try {
    await getServices().ledger.addPayment(shop.id, customerId, {
      ...payment,
      custom: customValues(formData),
    });
  } catch (error) {
    return { error: toErrorMessage(error), values };
  }
  redirect(`/customers/${customerId}`);
}

/** The one-line "add row" form on the sheet: a bill or a payment. */
export async function addRow(
  previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const kind = formData.get("kind");
  if (kind === "payment") return addPayment(previous, formData);
  return addBill(previous, formData);
}

export async function cancelEntry(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const shop = await requireBusiness();
  const values = textValues(formData);
  const input = cancelSchema.safeParse(values);
  if (!input.success) return invalid(values);

  try {
    await getServices().ledger.cancel(
      shop.id,
      input.data.entryId,
      input.data.reason,
    );
  } catch (error) {
    return { error: toErrorMessage(error), values };
  }
  revalidatePath(`/customers/${input.data.customerId}`);
  return {};
}
