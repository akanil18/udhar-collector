import { DomainError } from "../errors";

export class InvalidColumnNameError extends DomainError {
  readonly code = "invalid_column_name";
  constructor() {
    super("Enter a column name (up to 30 characters).");
  }
}

export class DuplicateColumnNameError extends DomainError {
  readonly code = "duplicate_column_name";
  constructor() {
    super("A column with this name already exists.");
  }
}

export class InvalidColumnTypeError extends DomainError {
  readonly code = "invalid_column_type";
  constructor() {
    super("Choose text, number or date for the column.");
  }
}

export class ColumnLimitReachedError extends DomainError {
  readonly code = "column_limit_reached";
  constructor(limit: number) {
    super(`You can show up to ${limit} extra columns. Hide one first.`);
  }
}

export class ColumnNotFoundError extends DomainError {
  readonly code = "column_not_found";
  constructor() {
    super("This column could not be found.");
  }
}

export class InvalidColumnValueError extends DomainError {
  readonly code = "invalid_column_value";
  constructor(columnName: string, hint: string) {
    super(`${columnName}: ${hint}`);
  }
}

export class InvalidItemNameError extends DomainError {
  readonly code = "invalid_item_name";
  constructor() {
    super("Enter each item's name (up to 60 characters).");
  }
}

export class TooManyItemsError extends DomainError {
  readonly code = "too_many_items";
  constructor(limit: number) {
    super(`A bill can have up to ${limit} items.`);
  }
}

export class EmptyBillError extends DomainError {
  readonly code = "empty_bill";
  constructor() {
    super("Add at least one item or enter the bill amount.");
  }
}

export class ZeroAmountError extends DomainError {
  readonly code = "zero_amount";
  constructor() {
    super("The amount must be more than zero.");
  }
}

export class FutureDateError extends DomainError {
  readonly code = "future_date";
  constructor() {
    super("The date cannot be in the future.");
  }
}

export class DueDateBeforeBillError extends DomainError {
  readonly code = "due_date_before_bill";
  constructor() {
    super("The due date cannot be before the bill date.");
  }
}

export class InvalidNoteError extends DomainError {
  readonly code = "invalid_note";
  constructor() {
    super("Keep the note under 200 characters.");
  }
}

export class InvalidPaymentModeError extends DomainError {
  readonly code = "invalid_payment_mode";
  constructor() {
    super("Choose how the customer paid.");
  }
}

export class EntryNotFoundError extends DomainError {
  readonly code = "entry_not_found";
  constructor() {
    super("This entry could not be found.");
  }
}

export class EntryAlreadyCancelledError extends DomainError {
  readonly code = "entry_already_cancelled";
  constructor() {
    super("This entry is already cancelled.");
  }
}

export class InvalidCancelReasonError extends DomainError {
  readonly code = "invalid_cancel_reason";
  constructor() {
    super("Say why you are cancelling this entry (up to 200 characters).");
  }
}
