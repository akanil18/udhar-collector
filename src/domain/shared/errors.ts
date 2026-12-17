import { DomainError } from "../errors";

export class InvalidMobileError extends DomainError {
  readonly code = "invalid_mobile";
  constructor() {
    super("Enter a valid 10-digit mobile number.");
  }
}

export class InvalidNameError extends DomainError {
  readonly code = "invalid_name";
  constructor(label: string) {
    super(`Enter your ${label} (up to 50 characters).`);
  }
}
