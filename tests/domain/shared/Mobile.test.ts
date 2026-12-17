import { describe, expect, it } from "vitest";
import { InvalidMobileError } from "@/domain/shared/errors";
import { Mobile } from "@/domain/shared/Mobile";

describe("Mobile", () => {
  it.each([
    ["9876543210", "9876543210"],
    ["98765 43210", "9876543210"],
    ["98765-43210", "9876543210"],
    ["+91 98765 43210", "9876543210"],
    ["919876543210", "9876543210"],
    ["09876543210", "9876543210"],
  ])("normalises %j to %j", (raw, expected) => {
    expect(Mobile.parse(raw).value).toBe(expected);
  });

  it.each([
    "",
    "12345",
    "5876543210",
    "98765432101",
    "98765abcde",
    "+1 9876543210",
  ])("rejects %j", (raw) => {
    expect(() => Mobile.parse(raw)).toThrow(InvalidMobileError);
  });

  it("treats the same number written differently as equal", () => {
    expect(
      Mobile.parse("+91 98765 43210").equals(Mobile.parse("9876543210")),
    ).toBe(true);
  });
});
