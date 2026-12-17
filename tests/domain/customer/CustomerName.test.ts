import { describe, expect, it } from "vitest";
import { CustomerName } from "@/domain/customer/CustomerName";
import { InvalidCustomerNameError } from "@/domain/customer/errors";

describe("CustomerName", () => {
  it("trims and collapses spaces", () => {
    expect(CustomerName.parse("  Ramesh   Kumar ").value).toBe("Ramesh Kumar");
  });

  it.each(["", "   "])("rejects a blank name %j", (raw) => {
    expect(() => CustomerName.parse(raw)).toThrow(InvalidCustomerNameError);
  });

  it("rejects more than 80 characters and accepts exactly 80", () => {
    expect(() => CustomerName.parse("a".repeat(81))).toThrow(
      InvalidCustomerNameError,
    );
    expect(CustomerName.parse("a".repeat(80)).value).toHaveLength(80);
  });
});
