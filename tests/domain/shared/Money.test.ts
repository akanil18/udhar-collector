import { describe, expect, it } from "vitest";
import { InvalidAmountError } from "@/domain/shared/errors";
import { Money } from "@/domain/shared/Money";

describe("Money", () => {
  it.each([
    ["250", 25_000],
    ["250.5", 25_050],
    ["250.05", 25_005],
    ["1,250", 125_000],
    [" 0.01 ", 1],
    ["₹ 99", 9_900],
  ])("parses %j rupees to %j paise", (raw, paise) => {
    expect(Money.parseRupees(raw).paise).toBe(paise);
  });

  it.each(["", "abc", "-5", "1.234", "1e3", "12.", ".5.5", "100000001"])(
    "rejects %j",
    (raw) => {
      expect(() => Money.parseRupees(raw)).toThrow(InvalidAmountError);
    },
  );

  it("only accepts whole paise", () => {
    expect(() => Money.ofPaise(1.5)).toThrow(InvalidAmountError);
    expect(Money.ofPaise(-300).paise).toBe(-300);
  });

  it("adds and subtracts without rounding errors", () => {
    const total = Money.sum([
      Money.parseRupees("0.10"),
      Money.parseRupees("0.20"),
    ]);
    expect(total.paise).toBe(30);
    expect(Money.ofPaise(500).minus(Money.ofPaise(800)).paise).toBe(-300);
    expect(Money.ofPaise(500).plus(Money.ofPaise(1)).paise).toBe(501);
  });

  it("knows its sign", () => {
    expect(Money.zero().isZero()).toBe(true);
    expect(Money.ofPaise(1).isPositive()).toBe(true);
    expect(Money.ofPaise(-1).isNegative()).toBe(true);
  });

  it("takes a percentage, rounding to the nearest paisa", () => {
    expect(Money.ofPaise(1_000).percent(10).paise).toBe(100);
    expect(Money.ofPaise(999).percent(5).paise).toBe(50);
    expect(Money.ofPaise(999).percent(2.5).paise).toBe(25);
  });
});
