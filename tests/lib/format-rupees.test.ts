import { describe, expect, it } from "vitest";
import { formatRupees } from "@/lib/format-rupees";

describe("formatRupees", () => {
  it("formats paise as rupees", () => {
    expect(formatRupees(82000)).toBe("₹820");
  });

  it("uses Indian digit grouping", () => {
    expect(formatRupees(12345600)).toBe("₹1,23,456");
  });

  it("shows paise only when present", () => {
    expect(formatRupees(82050)).toBe("₹820.50");
  });

  it("formats zero", () => {
    expect(formatRupees(0)).toBe("₹0");
  });
});
