"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getServices } from "@/composition";
import { toErrorMessage } from "@/lib/action-error";
import { requireBusiness } from "@/lib/current-user";
import { textValues, type FormState } from "@/lib/form-state";

const customerSchema = z.object({ name: z.string(), mobile: z.string() });
const editSchema = customerSchema.extend({ id: z.string() });

export async function createCustomer(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const shop = await requireBusiness();
  const values = textValues(formData);
  const input = customerSchema.safeParse(values);
  if (!input.success)
    return { error: "Enter a name and mobile number.", values };

  let customerId: string;
  try {
    const customer = await getServices().customers.add(
      shop.id,
      input.data.name,
      input.data.mobile,
    );
    customerId = customer.id;
  } catch (error) {
    return { error: toErrorMessage(error), values };
  }
  redirect(`/customers/${customerId}`);
}

export async function updateCustomer(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const shop = await requireBusiness();
  const values = textValues(formData);
  const input = editSchema.safeParse(values);
  if (!input.success)
    return { error: "Enter a name and mobile number.", values };

  try {
    await getServices().customers.update(
      shop.id,
      input.data.id,
      input.data.name,
      input.data.mobile,
    );
  } catch (error) {
    return { error: toErrorMessage(error), values };
  }
  redirect(`/customers/${input.data.id}`);
}
