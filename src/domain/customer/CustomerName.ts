import { InvalidCustomerNameError } from "./errors";

const MAX_LENGTH = 80;

export class CustomerName {
  private constructor(readonly value: string) {}

  static parse(raw: string): CustomerName {
    const normalized = raw.trim().replace(/\s+/g, " ");
    if (normalized.length === 0 || normalized.length > MAX_LENGTH) {
      throw new InvalidCustomerNameError();
    }
    return new CustomerName(normalized);
  }
}
