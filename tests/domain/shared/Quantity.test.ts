import { describe, expect, it } from "vitest";
import { InvalidQuantityError } from "@/domain/shared/errors";
import { Quantity } from "@/domain/shared/Quantity";

describe("Quantity", () => {
  it.each([
    ["2", 2_000],
    ["1.5", 1_500],
    ["0.25", 250],
    ["0.125", 125],
    [" 10 ", 10_000],
  ])("parses %j to %j thousandths", (raw, milli) => {
    expect(Quantity.parse(raw).milli).toBe(milli);
  });

  it.each(["", "0", "-1", "1.2345", "abc", "1000001"])("rejects %j", (raw) => {
    expect(() => Quantity.parse(raw)).toThrow(InvalidQuantityError);
  });

  it("prints itself without trailing zeros", () => {
    expect(Quantity.parse("1.500").toString()).toBe("1.5");
    expect(Quantity.parse("3").toString()).toBe("3");
    expect(Quantity.ofMilli(125).toString()).toBe("0.125");
  });
});
