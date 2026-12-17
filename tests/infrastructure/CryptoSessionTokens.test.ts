import { describe, expect, it } from "vitest";
import { CryptoSessionTokens } from "@/infrastructure/security/CryptoSessionTokens";

describe("CryptoSessionTokens", () => {
  const tokens = new CryptoSessionTokens();

  it("generates long, unique tokens", () => {
    const a = tokens.generate().token;
    const b = tokens.generate().token;
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(43);
  });

  it("returns a hash that matches hashing the token again", () => {
    const { token, tokenHash } = tokens.generate();
    expect(tokens.hash(token)).toBe(tokenHash);
  });

  it("never stores the token itself as its hash", () => {
    const { token, tokenHash } = tokens.generate();
    expect(tokenHash).not.toBe(token);
    expect(tokenHash).toMatch(/^[0-9a-f]{64}$/);
  });
});
