import { DomainError } from "../errors";

export class InvalidBusinessNameError extends DomainError {
  readonly code = "invalid_business_name";
  constructor() {
    super("Enter a shop name of up to 80 characters.");
  }
}

export class BusinessAlreadyExistsError extends DomainError {
  readonly code = "business_exists";
  constructor() {
    super("This account already has a shop.");
  }
}
