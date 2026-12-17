import { describe, expect, it } from "vitest";
import { formatMobile } from "@/lib/format-mobile";

describe("formatMobile", () => {
  it("splits a 10-digit number in two", () => {
    expect(formatMobile("9876543210")).toBe("98765 43210");
  });

  it("leaves anything else alone", () => {
    expect(formatMobile("")).toBe("");
    expect(formatMobile("12345")).toBe("12345");
  });
});
