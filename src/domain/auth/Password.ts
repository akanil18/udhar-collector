import { WeakPasswordError } from "./errors";

const MIN_LENGTH = 8;
const MAX_LENGTH = 128;

export class Password {
  private constructor(readonly value: string) {}

  static parse(raw: string): Password {
    if (raw.length < MIN_LENGTH || raw.length > MAX_LENGTH) {
      throw new WeakPasswordError();
    }
    return new Password(raw);
  }

  toString(): string {
    return "[password]";
  }

  toJSON(): string {
    return "[password]";
  }
}
