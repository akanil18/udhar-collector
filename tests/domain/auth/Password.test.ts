import { describe, expect, it } from "vitest";
import { WeakPasswordError } from "@/domain/auth/errors";
import { Password } from "@/domain/auth/Password";

describe("Password", () => {
  it("accepts a password of 8 or more characters", () => {
    expect(Password.parse("longenough").value).toBe("longenough");
  });

  it("rejects fewer than 8 characters", () => {
    expect(() => Password.parse("short")).toThrow(WeakPasswordError);
  });

  it("rejects more than 128 characters", () => {
    expect(() => Password.parse("a".repeat(129))).toThrow(WeakPasswordError);
  });

  it("does not trim or change what the user typed", () => {
    expect(Password.parse("  spaced out  ").value).toBe("  spaced out  ");
  });

  it("never reveals itself when printed", () => {
    const password = Password.parse("supersecret1");
    expect(String(password)).not.toContain("supersecret1");
    expect(JSON.stringify(password)).not.toContain("supersecret1");
  });
});
