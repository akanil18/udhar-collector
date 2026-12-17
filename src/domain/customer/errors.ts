import { DomainError } from "../errors";

export class InvalidCustomerNameError extends DomainError {
  readonly code = "invalid_customer_name";
  constructor() {
    super("Enter the customer's name (up to 80 characters).");
  }
}

export class DuplicateCustomerMobileError extends DomainError {
  readonly code = "duplicate_customer_mobile";
  constructor() {
    super("A customer with this mobile number already exists.");
  }
}

export class CustomerNotFoundError extends DomainError {
  readonly code = "customer_not_found";
  constructor() {
    super("This customer could not be found.");
  }
}
