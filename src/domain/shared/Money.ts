import { InvalidAmountError } from "./errors";

/** Up to ₹1 crore can be typed in one go. */
const MAX_TYPED_RUPEES = 10_000_000;
const RUPEES = /^(\d+)(?:\.(\d{1,2}))?$/;

/** An amount of Indian money in whole paise. Never a float. */
export class Money {
  private constructor(readonly paise: number) {}

  static ofPaise(paise: number): Money {
    if (!Number.isSafeInteger(paise)) throw new InvalidAmountError();
    return new Money(paise);
  }

  static zero(): Money {
    return new Money(0);
  }

  /** Parses what a person types, such as "1,250.50" or "₹ 99". */
  static parseRupees(raw: string): Money {
    const cleaned = raw.replace(/[₹,\s]/g, "");
    const match = RUPEES.exec(cleaned);
    if (!match) throw new InvalidAmountError();
    const rupees = Number(match[1]);
    if (rupees > MAX_TYPED_RUPEES) throw new InvalidAmountError();
    const paise = Number((match[2] ?? "").padEnd(2, "0"));
    return new Money(rupees * 100 + paise);
  }

  static sum(amounts: Money[]): Money {
    return amounts.reduce((total, next) => total.plus(next), Money.zero());
  }

  plus(other: Money): Money {
    return Money.ofPaise(this.paise + other.paise);
  }

  minus(other: Money): Money {
    return Money.ofPaise(this.paise - other.paise);
  }

  percent(rate: number): Money {
    return Money.ofPaise(Math.round((this.paise * rate) / 100));
  }

  isZero(): boolean {
    return this.paise === 0;
  }

  isPositive(): boolean {
    return this.paise > 0;
  }

  isNegative(): boolean {
    return this.paise < 0;
  }
}
