import { afterAll } from "vitest";
import { createPool } from "@/infrastructure/postgres/createPool";
import { PgSessionRepository } from "@/infrastructure/postgres/PgSessionRepository";
import { PgUserRepository } from "@/infrastructure/postgres/PgUserRepository";
import { authRepositoriesContract } from "./contracts/authRepositoriesContract";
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
}
