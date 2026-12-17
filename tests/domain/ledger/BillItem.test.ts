import { describe, expect, it } from "vitest";
import { BillItem } from "@/domain/ledger/BillItem";
import { InvalidItemNameError } from "@/domain/ledger/errors";
import { Money } from "@/domain/shared/Money";
import { Quantity } from "@/domain/shared/Quantity";

const item = (name: string, qty: string, rate: string) =>
  BillItem.create(name, Quantity.parse(qty), Money.parseRupees(rate));

describe("BillItem", () => {
  it("multiplies quantity by rate", () => {
    expect(item("Rice", "2", "60").amount.paise).toBe(12_000);
  });

  it("handles part quantities and rounds to the nearest paisa", () => {
    expect(item("Sugar", "1.5", "45").amount.paise).toBe(6_750);
    expect(item("Dal", "0.333", "10").amount.paise).toBe(333);
    expect(item("Oil", "0.125", "0.05").amount.paise).toBe(1);
  });

  it("tidies the name", () => {
    expect(item("  Basmati   rice ", "1", "1").name).toBe("Basmati rice");
  });

  it.each(["", "   ", "x".repeat(61)])("rejects the name %j", (name) => {
    expect(() => item(name, "1", "1")).toThrow(InvalidItemNameError);
  });

  it("turns into a plain record", () => {
    expect(item("Rice", "2", "60").toRecord()).toEqual({
      name: "Rice",
      quantityMilli: 2_000,
      ratePaise: 6_000,
      amountPaise: 12_000,
    });
  });
});
