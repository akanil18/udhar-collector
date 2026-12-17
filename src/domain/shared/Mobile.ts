import { InvalidMobileError } from "./errors";

const INDIAN_MOBILE = /^[6-9]\d{9}$/;

export class Mobile {
  private constructor(readonly value: string) {}

  static parse(raw: string): Mobile {
    const digits = raw.replace(/[\s-]/g, "").replace(/^\+/, "");
    const national = Mobile.stripPrefix(digits);
    if (!INDIAN_MOBILE.test(national)) throw new InvalidMobileError();
    return new Mobile(national);
  }

  equals(other: Mobile): boolean {
    return this.value === other.value;
  }

  private static stripPrefix(digits: string): string {
    if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
    return digits;
  }
}
