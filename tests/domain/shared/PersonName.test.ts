import { describe, expect, it } from "vitest";
import { InvalidNameError } from "@/domain/shared/errors";
import { PersonName } from "@/domain/shared/PersonName";

describe("PersonName", () => {
  it("trims and collapses spaces", () => {
    expect(PersonName.parse("  Anil   Kumar ", "first name").value).toBe(
      "Anil Kumar",
    );
  });

  it.each(["", "   "])("rejects a blank name %j", (raw) => {
    expect(() => PersonName.parse(raw, "first name")).toThrow(InvalidNameError);
  });

  it("rejects more than 50 characters", () => {
    expect(() => PersonName.parse("a".repeat(51), "last name")).toThrow(
      InvalidNameError,
    );
  });

  it("names the field in the error message", () => {
    expect(() => PersonName.parse("", "last name")).toThrow(/last name/);
  });
});
