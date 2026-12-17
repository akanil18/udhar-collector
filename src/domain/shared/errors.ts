import { DomainError } from "../errors";

export class InvalidMobileError extends DomainError {
  readonly code = "invalid_mobile";
  constructor() {
    super("Enter a valid 10-digit mobile number.");
  }
}

export class InvalidAmountError extends DomainError {
  readonly code = "invalid_amount";
  constructor(message = "Enter a valid amount, like 250 or 250.50.") {
    super(message);
  }
}

export class InvalidDateError extends DomainError {
  readonly code = "invalid_date";
  constructor(message = "Enter a valid date.") {
    super(message);
  }
}

export class InvalidQuantityError extends DomainError {
  readonly code = "invalid_quantity";
  constructor() {
    super("Enter a quantity greater than zero, like 2 or 1.5.");
  }
}

export class InvalidNameError extends DomainError {
  readonly code = "invalid_name";
  constructor(label: string) {
    super(`Enter your ${label} (up to 50 characters).`);
  }
}
