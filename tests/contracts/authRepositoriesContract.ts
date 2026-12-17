import { beforeEach, describe, expect, it } from "vitest";
import { Email } from "@/domain/auth/Email";
import { newUser } from "../support/newUser";
import { EmailAlreadyRegisteredError } from "@/domain/auth/errors";
import type {
  SessionReader,
  SessionWriter,
  UserReader,
  UserWriter,
} from "@/domain/auth/ports";

export type AuthRepositories = {
  users: UserReader & UserWriter;
  sessions: SessionReader & SessionWriter;
};

/** Every implementation of the auth repositories must pass this suite. */
export function authRepositoriesContract(
  name: string,
  create: () => Promise<AuthRepositories>,
) {
  describe(`${name}: auth repositories`, () => {
    let repos: AuthRepositories;

    beforeEach(async () => {
      repos = await create();
    });

    const createUser = (address = "a@shop.com") =>
      repos.users.create(newUser(address));

    it("creates a user and finds it by id and by email", async () => {
      const user = await createUser();
      expect((await repos.users.findById(user.id))?.email.value).toBe(
        "a@shop.com",
      );
      expect(
        (await repos.users.findByEmail(Email.parse("A@shop.com")))?.id,
      ).toBe(user.id);
    });

    it("stores the profile details", async () => {
      const user = await createUser();
      const found = await repos.users.findById(user.id);
      expect(found).toMatchObject({
        firstName: "Anil",
        lastName: "Kumar",
        mobile: "9876543210",
      });
    });

    it("returns null for unknown users", async () => {
      expect(
        await repos.users.findByEmail(Email.parse("no@shop.com")),
      ).toBeNull();
      expect(
        await repos.users.findById("00000000-0000-0000-0000-000000000000"),
      ).toBeNull();
    });

    it("rejects a duplicate email", async () => {
      await createUser();
      await expect(createUser()).rejects.toThrow(EmailAlreadyRegisteredError);
    });

    it("stores and finds a session by token hash", async () => {
      const user = await createUser();
      const expiresAt = new Date("2030-01-01T00:00:00Z");
      await repos.sessions.create({
        userId: user.id,
        tokenHash: "h1",
        expiresAt,
      });
      const found = await repos.sessions.findByTokenHash("h1");
      expect(found?.userId).toBe(user.id);
      expect(found?.expiresAt.getTime()).toBe(expiresAt.getTime());
    });

    it("returns null for an unknown session", async () => {
      expect(await repos.sessions.findByTokenHash("nope")).toBeNull();
    });

    it("deletes a session", async () => {
      const user = await createUser();
      await repos.sessions.create({
        userId: user.id,
        tokenHash: "h2",
        expiresAt: new Date("2030-01-01T00:00:00Z"),
      });
      await repos.sessions.deleteByTokenHash("h2");
      expect(await repos.sessions.findByTokenHash("h2")).toBeNull();
    });
  });
}
