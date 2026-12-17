import { describe, expect, it } from "vitest";
import { Password } from "@/domain/auth/Password";
import { Argon2PasswordHasher } from "@/infrastructure/security/Argon2PasswordHasher";

describe("Argon2PasswordHasher", () => {
  const hasher = new Argon2PasswordHasher();
  const password = Password.parse("correct-horse");

  it("produces an argon2id hash, not the password", async () => {
    const hash = await hasher.hash(password);
    expect(hash).toMatch(/^\$argon2id\$/);
    expect(hash).not.toContain("correct-horse");
  });

  it("uses a fresh salt each time", async () => {
    expect(await hasher.hash(password)).not.toBe(await hasher.hash(password));
  });

  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hasher.hash(password);
    expect(await hasher.verify(hash, password)).toBe(true);
    expect(await hasher.verify(hash, Password.parse("wrong-horse"))).toBe(
      false,
    );
  });

  it("treats a malformed hash as a mismatch", async () => {
    expect(await hasher.verify("not-a-hash", password)).toBe(false);
  });
});
