import { afterAll } from "vitest";
import { Email } from "@/domain/auth/Email";
import { createPool } from "@/infrastructure/postgres/createPool";
import { PgBusinessRepository } from "@/infrastructure/postgres/PgBusinessRepository";
import { PgSessionRepository } from "@/infrastructure/postgres/PgSessionRepository";
import { PgUserRepository } from "@/infrastructure/postgres/PgUserRepository";
import { authRepositoriesContract } from "./contracts/authRepositoriesContract";
import { businessRepositoryContract } from "./contracts/businessRepositoryContract";
import { testDatabaseUrl } from "./support/testDatabase";

const url = testDatabaseUrl();

if (url) {
  const pool = createPool(url);
  afterAll(() => pool.end());

  authRepositoriesContract("postgres", async () => {
    await pool.query("TRUNCATE sessions, users CASCADE");
    return {
      users: new PgUserRepository(pool),
      sessions: new PgSessionRepository(pool),
    };
  });

  businessRepositoryContract("postgres", async () => {
    await pool.query("TRUNCATE sessions, users CASCADE");
    const users = new PgUserRepository(pool);
    let counter = 0;
    return {
      businesses: new PgBusinessRepository(pool),
      createOwner: async () =>
        (
          await users.create({
            email: Email.parse(`owner${++counter}@shop.com`),
            passwordHash: "hash",
          })
        ).id,
    };
  });
}
