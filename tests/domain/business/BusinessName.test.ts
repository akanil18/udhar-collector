import { describe, expect, it } from "vitest";
import { BusinessName } from "@/domain/business/BusinessName";
import { InvalidBusinessNameError } from "@/domain/business/errors";

describe("BusinessName", () => {
  it("trims surrounding spaces and collapses inner ones", () => {
    expect(BusinessName.parse("  Sharma   General  Store ").value).toBe(
      "Sharma General Store",
    );
  });

  it.each(["", "   "])("rejects blank name %j", (raw) => {
    expect(() => BusinessName.parse(raw)).toThrow(InvalidBusinessNameError);
  });

  it("rejects names longer than 80 characters", () => {
    expect(() => BusinessName.parse("a".repeat(81))).toThrow(
      InvalidBusinessNameError,
    );
  });

  it("accepts exactly 80 characters", () => {
    expect(BusinessName.parse("a".repeat(80)).value).toHaveLength(80);
  });
});
