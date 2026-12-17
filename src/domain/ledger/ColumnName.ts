import { InvalidColumnNameError } from "./errors";

const MAX_LENGTH = 30;

export class ColumnName {
  private constructor(readonly value: string) {}

  static parse(raw: string): ColumnName {
    const normalized = raw.trim().replace(/\s+/g, " ");
    if (normalized.length === 0 || normalized.length > MAX_LENGTH) {
      throw new InvalidColumnNameError();
    }
    return new ColumnName(normalized);
  }

  sameAs(other: string): boolean {
    return this.value.toLowerCase() === other.trim().toLowerCase();
  }
}
