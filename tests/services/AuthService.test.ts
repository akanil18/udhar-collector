import { beforeEach, describe, expect, it } from "vitest";
import {
  EmailAlreadyRegisteredError,
  InvalidCredentialsError,
  InvalidEmailError,
  WeakPasswordError,
} from "@/domain/auth/errors";
import { InMemorySessionRepository } from "@/infrastructure/memory/InMemorySessionRepository";
import { InMemoryUserRepository } from "@/infrastructure/memory/InMemoryUserRepository";
import { AuthService } from "@/services/AuthService";
import {
  FakeClock,
  FakePasswordHasher,
  FakeSessionTokens,
} from "../support/fakes";

const EMAIL = "owner@shop.com";
const PASSWORD = "correct-horse";

function setup() {
  const users = new InMemoryUserRepository();
  const sessions = new InMemorySessionRepository();
  const tokens = new FakeSessionTokens();
  const clock = new FakeClock();
  const auth = new AuthService({
    users,
    sessions,
    hasher: new FakePasswordHasher(),
    tokens,
    clock,
    sessionLifetimeDays: 30,
  });
  return { auth, sessions, tokens, clock };
}

describe("AuthService", () => {
  let ctx: ReturnType<typeof setup>;

  beforeEach(() => {
    ctx = setup();
  });

  describe("register", () => {
    it("stores the hasher's output, not the plain password", async () => {
      const user = await ctx.auth.register(EMAIL, PASSWORD);
      expect(user.email.value).toBe(EMAIL);
      expect(user.passwordHash).toBe(`hashed:${PASSWORD}`);
      expect(user.passwordHash).not.toBe(PASSWORD);
    });

    it("rejects an email that is already registered", async () => {
      await ctx.auth.register(EMAIL, PASSWORD);
      await expect(
        ctx.auth.register("OWNER@shop.com", PASSWORD),
      ).rejects.toThrow(EmailAlreadyRegisteredError);
    });

    it("rejects an invalid email", async () => {
      await expect(ctx.auth.register("nope", PASSWORD)).rejects.toThrow(
        InvalidEmailError,
      );
    });

    it("rejects a weak password", async () => {
      await expect(ctx.auth.register(EMAIL, "short")).rejects.toThrow(
        WeakPasswordError,
      );
    });
  });

  describe("login", () => {
    beforeEach(async () => {
      await ctx.auth.register(EMAIL, PASSWORD);
    });

    it("returns a session token that identifies the user", async () => {
      const { token, user } = await ctx.auth.login(EMAIL, PASSWORD);
      expect(user.email.value).toBe(EMAIL);
      expect((await ctx.auth.authenticate(token))?.id).toBe(user.id);
    });

    it("stores only a hash of the token", async () => {
      const { token } = await ctx.auth.login(EMAIL, PASSWORD);
      expect(await ctx.sessions.findByTokenHash(token)).toBeNull();
      expect(
        await ctx.sessions.findByTokenHash(ctx.tokens.hash(token)),
      ).not.toBeNull();
    });

    it.each([
      ["wrong password", EMAIL, "wrong-password"],
      ["unknown email", "nobody@shop.com", PASSWORD],
      ["malformed email", "nope", PASSWORD],
      ["too-short password", EMAIL, "x"],
    ])("gives the same error for %s", async (_label, email, password) => {
      await expect(ctx.auth.login(email, password)).rejects.toThrow(
        InvalidCredentialsError,
      );
    });
  });

  describe("authenticate", () => {
    it("returns null for an unknown token", async () => {
      expect(await ctx.auth.authenticate("unknown")).toBeNull();
    });

    it("returns null once the session has expired", async () => {
      await ctx.auth.register(EMAIL, PASSWORD);
      const { token } = await ctx.auth.login(EMAIL, PASSWORD);
      ctx.clock.advanceDays(31);
      expect(await ctx.auth.authenticate(token)).toBeNull();
    });

    it("still works just before expiry", async () => {
      await ctx.auth.register(EMAIL, PASSWORD);
      const { token } = await ctx.auth.login(EMAIL, PASSWORD);
      ctx.clock.advanceDays(29);
      expect(await ctx.auth.authenticate(token)).not.toBeNull();
    });
  });

  describe("logout", () => {
    it("ends the session", async () => {
      await ctx.auth.register(EMAIL, PASSWORD);
      const { token } = await ctx.auth.login(EMAIL, PASSWORD);
      await ctx.auth.logout(token);
      expect(await ctx.auth.authenticate(token)).toBeNull();
    });
  });
});
