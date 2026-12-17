import { Money } from "../shared/Money";
import type { Quantity } from "../shared/Quantity";
import { InvalidItemNameError } from "./errors";

const MAX_NAME_LENGTH = 60;

export type BillItemRecord = {
  name: string;
  quantityMilli: number;
  ratePaise: number;
  amountPaise: number;
};

/** One line on a bill: name × quantity at a rate. */
export class BillItem {
  private constructor(
    readonly name: string,
    readonly quantity: Quantity,
    readonly rate: Money,
    readonly amount: Money,
  ) {}

  static create(rawName: string, quantity: Quantity, rate: Money): BillItem {
    const name = rawName.trim().replace(/\s+/g, " ");
    if (name.length === 0 || name.length > MAX_NAME_LENGTH) {
      throw new InvalidItemNameError();
    }
    return new BillItem(
      name,
      quantity,
      rate,
      BillItem.lineTotal(quantity, rate),
    );
  }

  toRecord(): BillItemRecord {
    return {
      name: this.name,
      quantityMilli: this.quantity.milli,
      ratePaise: this.rate.paise,
      amountPaise: this.amount.paise,
    };
  }

  // BigInt keeps quantity × rate exact before rounding to the nearest paisa.
  private static lineTotal(quantity: Quantity, rate: Money): Money {
    const thousandths = BigInt(quantity.milli) * BigInt(rate.paise);
    const rounded = (thousandths + BigInt(500)) / BigInt(1000);
    return Money.ofPaise(Number(rounded));
  }
}
