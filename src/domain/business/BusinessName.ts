import { InvalidBusinessNameError } from "./errors";

const MAX_LENGTH = 80;

export class BusinessName {
  private constructor(readonly value: string) {}

  static parse(raw: string): BusinessName {
    const normalized = raw.trim().replace(/\s+/g, " ");
    if (normalized.length === 0 || normalized.length > MAX_LENGTH) {
      throw new InvalidBusinessNameError();
    }
    return new BusinessName(normalized);
  }
}
