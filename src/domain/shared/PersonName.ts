import { InvalidNameError } from "./errors";

const MAX_LENGTH = 50;

export class PersonName {
  private constructor(readonly value: string) {}

  /** `label` (e.g. "first name") is used in the error message. */
  static parse(raw: string, label: string): PersonName {
    const normalized = raw.trim().replace(/\s+/g, " ");
    if (normalized.length === 0 || normalized.length > MAX_LENGTH) {
      throw new InvalidNameError(label);
    }
    return new PersonName(normalized);
  }
}
