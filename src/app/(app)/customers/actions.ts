"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getServices } from "@/composition";
import { toErrorMessage } from "@/lib/action-error";
import { getCurrentBusiness, requireUser } from "@/lib/current-user";
import { textValues, type FormState } from "@/lib/form-state";

const customerSchema = z.object({ name: z.string(), mobile: z.string() });
const editSchema = customerSchema.extend({ id: z.string() });

async function currentShopId(): Promise<string> {
  await requireUser();
  const business = await getCurrentBusiness();
  if (!business) redirect("/setup");
  return business.id;
}

export async function createCustomer(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const shopId = await currentShopId();
  const values = textValues(formData);
  const input = customerSchema.safeParse(values);
  if (!input.success)
    return { error: "Enter a name and mobile number.", values };

  try {
    await getServices().customers.add(
      shopId,
      input.data.name,
      input.data.mobile,
    );
  } catch (error) {
    return { error: toErrorMessage(error), values };
  }
  redirect("/customers");
}

export async function updateCustomer(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const shopId = await currentShopId();
  const values = textValues(formData);
  const input = editSchema.safeParse(values);
  if (!input.success)
    return { error: "Enter a name and mobile number.", values };

  try {
    await getServices().customers.update(
      shopId,
      input.data.id,
      input.data.name,
      input.data.mobile,
    );
  } catch (error) {
    return { error: toErrorMessage(error), values };
  }
  redirect("/customers");
}
