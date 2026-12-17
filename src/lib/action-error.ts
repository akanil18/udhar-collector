import { DomainError } from "@/domain/errors";

/** Safe text to show a user. Unexpected errors are logged, never shown. */
export function toErrorMessage(error: unknown): string {
  if (error instanceof DomainError) return error.message;
  console.error(error);
  return "Something went wrong. Please try again.";
}
