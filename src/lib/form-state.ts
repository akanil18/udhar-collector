/** `values` hands typed text (never a password) back so a failed form keeps it. */
export type FormState = { error?: string; values?: Record<string, string> };

export const emptyFormState: FormState = {};

/** The text fields of a submitted form, without passwords or files. */
export function textValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [name, value] of formData) {
    if (typeof value === "string" && name !== "password") values[name] = value;
  }
  return values;
}
