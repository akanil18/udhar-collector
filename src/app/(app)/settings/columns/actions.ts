"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getServices } from "@/composition";
import { toErrorMessage } from "@/lib/action-error";
import { requireBusiness } from "@/lib/current-user";
import { textValues, type FormState } from "@/lib/form-state";

const PAGE = "/settings/columns";

const addSchema = z.object({ name: z.string(), type: z.string() });
const renameSchema = z.object({ id: z.string(), name: z.string() });
const changeSchema = z.object({
  id: z.string(),
  change: z.enum(["up", "down", "hide", "show"]),
});

async function run(work: (shopId: string) => Promise<unknown>, values = {}) {
  const shop = await requireBusiness();
  try {
    await work(shop.id);
  } catch (error) {
    return { error: toErrorMessage(error), values };
  }
  revalidatePath(PAGE);
  return {};
}

export async function addColumn(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = textValues(formData);
  const input = addSchema.safeParse(values);
  if (!input.success) return { error: "Enter a column name.", values };
  return run(
    (shop) => getServices().columns.add(shop, input.data.name, input.data.type),
    values,
  );
}

export async function renameColumn(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = textValues(formData);
  const input = renameSchema.safeParse(values);
  if (!input.success) return { error: "Enter a column name.", values };
  return run(
    (shop) =>
      getServices().columns.rename(shop, input.data.id, input.data.name),
    values,
  );
}

export async function changeColumn(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const input = changeSchema.safeParse(textValues(formData));
  if (!input.success)
    return { error: "Something went wrong. Please try again." };
  const { id, change } = input.data;
  const columns = getServices().columns;
  return run((shop) => {
    if (change === "hide") return columns.hide(shop, id);
    if (change === "show") return columns.show(shop, id);
    return columns.move(shop, id, change);
  });
}
