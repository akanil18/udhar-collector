import { InvalidQuantityError } from "./errors";

const QUANTITY = /^(\d+)(?:\.(\d{1,3}))?$/;
const MAX_UNITS = 1_000_000;

/** How many of an item, kept in thousandths so 1.5 kg needs no float. */
export class Quantity {
  private constructor(readonly milli: number) {}

  static parse(raw: string): Quantity {
    const match = QUANTITY.exec(raw.trim());
    if (!match) throw new InvalidQuantityError();
    const units = Number(match[1]);
    const milli = units * 1000 + Number((match[2] ?? "").padEnd(3, "0"));
    if (milli <= 0 || units > MAX_UNITS) throw new InvalidQuantityError();
    return new Quantity(milli);
  }

  static ofMilli(milli: number): Quantity {
    if (!Number.isSafeInteger(milli) || milli <= 0) {
      throw new InvalidQuantityError();
    }
    return new Quantity(milli);
  }

  toString(): string {
    const units = Math.floor(this.milli / 1000);
    const fraction = String(this.milli % 1000)
      .padStart(3, "0")
      .replace(/0+$/, "");
    return fraction ? `${units}.${fraction}` : String(units);
  }
}
