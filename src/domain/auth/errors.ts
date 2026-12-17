import { DomainError } from "../errors";

export class InvalidEmailError extends DomainError {
  readonly code = "invalid_email";
  constructor() {
    super("Enter a valid email address.");
  }
}

export class WeakPasswordError extends DomainError {
  readonly code = "weak_password";
  constructor() {
    super("Use a password of 8 to 128 characters.");
  }
}

export class EmailAlreadyRegisteredError extends DomainError {
  readonly code = "email_taken";
  constructor() {
    super("An account with this email already exists.");
  }
}

export class InvalidCredentialsError extends DomainError {
  readonly code = "invalid_credentials";
  constructor() {
    super("Email or password is wrong.");
  }
}
