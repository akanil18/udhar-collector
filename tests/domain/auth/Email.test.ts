import { describe, expect, it } from "vitest";
import { Email } from "@/domain/auth/Email";
import { InvalidEmailError } from "@/domain/auth/errors";

describe("Email", () => {
  it("trims and lowercases", () => {
    expect(Email.parse("  Anil@Example.COM ").value).toBe("anil@example.com");
  });

  it.each(["", "anil", "anil@", "@example.com", "anil@example", "a b@c.com"])(
    "rejects %j",
    (raw) => {
      expect(() => Email.parse(raw)).toThrow(InvalidEmailError);
    },
  );

  it("treats equal addresses as equal", () => {
    expect(Email.parse("A@b.com").equals(Email.parse("a@B.com"))).toBe(true);
  });
});
