import { runner } from "node-pg-migrate";
import { testDatabaseUrl } from "./support/testDatabase";

/** Brings the test database up to the latest migration before any test runs. */
export default async function setup() {
  const databaseUrl = testDatabaseUrl();
  if (!databaseUrl) return;

  await runner({
    databaseUrl,
    dir: "migrations",
    direction: "up",
    migrationsTable: "pgmigrations",
    log: () => {},
  });
}
