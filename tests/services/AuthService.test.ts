import { beforeEach, describe, expect, it } from "vitest";
import {
  EmailAlreadyRegisteredError,
  InvalidCredentialsError,
  InvalidEmailError,
  WeakPasswordError,
} from "@/domain/auth/errors";
import { InvalidMobileError, InvalidNameError } from "@/domain/shared/errors";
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

const profile = { firstName: "Anil", lastName: "Kumar", mobile: "9876543210" };

function register(auth: AuthService, email: string, password: string) {
  return auth.register({ ...profile, email, password });
}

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
      const user = await register(ctx.auth, EMAIL, PASSWORD);
      expect(user.email.value).toBe(EMAIL);
      expect(user.passwordHash).toBe(`hashed:${PASSWORD}`);
      expect(user.passwordHash).not.toBe(PASSWORD);
    });

    it("rejects an email that is already registered", async () => {
      await register(ctx.auth, EMAIL, PASSWORD);
      await expect(
        register(ctx.auth, "OWNER@shop.com", PASSWORD),
      ).rejects.toThrow(EmailAlreadyRegisteredError);
    });

    it("keeps the profile details in normalised form", async () => {
      const user = await register(ctx.auth, EMAIL, PASSWORD);
      const withSpaces = await ctx.auth.register({
        firstName: "  Sunita ",
        lastName: "Devi",
        mobile: "+91 98765 43211",
        email: "sunita@shop.com",
        password: PASSWORD,
      });
      expect(user.firstName).toBe("Anil");
      expect(withSpaces).toMatchObject({
        firstName: "Sunita",
        mobile: "9876543211",
      });
    });

    it.each([
      ["first name", { firstName: " " }, InvalidNameError],
      ["last name", { lastName: "" }, InvalidNameError],
      ["mobile number", { mobile: "12345" }, InvalidMobileError],
    ])("rejects a bad %s", async (_label, change, error) => {
      await expect(
        ctx.auth.register({
          ...profile,
          email: EMAIL,
          password: PASSWORD,
          ...change,
        }),
      ).rejects.toThrow(error);
    });

    it("rejects an invalid email", async () => {
      await expect(register(ctx.auth, "nope", PASSWORD)).rejects.toThrow(
        InvalidEmailError,
      );
    });

    it("rejects a weak password", async () => {
      await expect(register(ctx.auth, EMAIL, "short")).rejects.toThrow(
        WeakPasswordError,
      );
    });
  });

  describe("login", () => {
    beforeEach(async () => {
      await register(ctx.auth, EMAIL, PASSWORD);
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
      await register(ctx.auth, EMAIL, PASSWORD);
      const { token } = await ctx.auth.login(EMAIL, PASSWORD);
      ctx.clock.advanceDays(31);
      expect(await ctx.auth.authenticate(token)).toBeNull();
    });

    it("still works just before expiry", async () => {
      await register(ctx.auth, EMAIL, PASSWORD);
      const { token } = await ctx.auth.login(EMAIL, PASSWORD);
      ctx.clock.advanceDays(29);
      expect(await ctx.auth.authenticate(token)).not.toBeNull();
    });
  });

  describe("logout", () => {
    it("ends the session", async () => {
      await register(ctx.auth, EMAIL, PASSWORD);
      const { token } = await ctx.auth.login(EMAIL, PASSWORD);
      await ctx.auth.logout(token);
      expect(await ctx.auth.authenticate(token)).toBeNull();
    });
  });
});
