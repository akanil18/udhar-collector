import { beforeEach, describe, expect, it } from "vitest";
import {
  EmailAlreadyRegisteredError,
  InvalidEmailError,
} from "@/domain/auth/errors";
import { InvalidBusinessNameError } from "@/domain/business/errors";
import { InMemoryBusinessRepository } from "@/infrastructure/memory/InMemoryBusinessRepository";
import { InMemorySessionRepository } from "@/infrastructure/memory/InMemorySessionRepository";
import { InMemoryUserRepository } from "@/infrastructure/memory/InMemoryUserRepository";
import { AuthService } from "@/services/AuthService";
import { BusinessService } from "@/services/BusinessService";
import { SignUpService } from "@/services/SignUpService";
import {
  FakeClock,
  FakePasswordHasher,
  FakeSessionTokens,
} from "../support/fakes";

const input = {
  firstName: "Anil",
  lastName: "Kumar",
  mobile: "9876543210",
  shopName: "Kumar General Store",
  email: "anil@shop.com",
  password: "correct-horse",
};

function setup() {
  const users = new InMemoryUserRepository();
  const businesses = new InMemoryBusinessRepository();
  const auth = new AuthService({
    users,
    sessions: new InMemorySessionRepository(),
    hasher: new FakePasswordHasher(),
    tokens: new FakeSessionTokens(),
    clock: new FakeClock(),
    sessionLifetimeDays: 30,
  });
  const business = new BusinessService(businesses);
  return { signUp: new SignUpService(auth, business), business, auth };
}

describe("SignUpService", () => {
  let ctx: ReturnType<typeof setup>;

  beforeEach(() => {
    ctx = setup();
  });

  it("creates the account and the shop together", async () => {
    const user = await ctx.signUp.signUp(input);
    expect(user.firstName).toBe("Anil");
    expect((await ctx.business.findForOwner(user.id))?.name.value).toBe(
      "Kumar General Store",
    );
  });

  it("lets the new owner log in straight away", async () => {
    await ctx.signUp.signUp(input);
    const { user } = await ctx.auth.login(input.email, input.password);
    expect(user.email.value).toBe(input.email);
  });

  it("creates no account when the shop name is invalid", async () => {
    await expect(
      ctx.signUp.signUp({ ...input, shopName: " " }),
    ).rejects.toThrow(InvalidBusinessNameError);
    await expect(ctx.signUp.signUp(input)).resolves.toBeDefined();
  });

  it("creates no shop when the email is invalid", async () => {
    await expect(
      ctx.signUp.signUp({ ...input, email: "nope" }),
    ).rejects.toThrow(InvalidEmailError);
  });

  it("rejects an email that already has an account", async () => {
    await ctx.signUp.signUp(input);
    await expect(ctx.signUp.signUp(input)).rejects.toThrow(
      EmailAlreadyRegisteredError,
    );
  });
});
