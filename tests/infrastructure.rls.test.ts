import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Email } from "@/domain/auth/Email";
import { createPool } from "@/infrastructure/postgres/createPool";
import { PgUserRepository } from "@/infrastructure/postgres/PgUserRepository";
import { withUserContext } from "@/infrastructure/postgres/withUserContext";
import { testDatabaseUrl } from "./support/testDatabase";

const url = testDatabaseUrl();

describe.skipIf(!url)("row-level security on businesses", () => {
  const pool = createPool(url ?? "postgresql://unused@localhost/unused");
  let ownerA: string;
  let ownerB: string;

  beforeAll(async () => {
    await pool.query("TRUNCATE sessions, users CASCADE");
    const users = new PgUserRepository(pool);
    const make = async (address: string) =>
      (await users.create({ email: Email.parse(address), passwordHash: "h" }))
        .id;
    ownerA = await make("a@shop.com");
    ownerB = await make("b@shop.com");
    await withUserContext(pool, ownerA, (db) =>
      db.query(
        "INSERT INTO businesses (owner_id, name) VALUES ($1, 'Shop A')",
        [ownerA],
      ),
    );
    await withUserContext(pool, ownerB, (db) =>
      db.query(
        "INSERT INTO businesses (owner_id, name) VALUES ($1, 'Shop B')",
        [ownerB],
      ),
    );
  });

  afterAll(() => pool.end());

  it("lets an owner see only their own shop", async () => {
    const names = await withUserContext(pool, ownerA, async (db) =>
      (await db.query("SELECT name FROM businesses")).rows.map((r) => r.name),
    );
    expect(names).toEqual(["Shop A"]);
  });

  it("hides every shop when no user is set", async () => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SET LOCAL ROLE app_user");
      const { rows } = await client.query("SELECT name FROM businesses");
      expect(rows).toEqual([]);
    } finally {
      await client.query("ROLLBACK");
      client.release();
    }
  });

  it("blocks creating a shop for someone else", async () => {
    await expect(
      withUserContext(pool, ownerA, (db) =>
        db.query(
          "INSERT INTO businesses (owner_id, name) VALUES ($1, 'Fake')",
          [ownerB],
        ),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("does not let an owner change another owner's shop", async () => {
    const updated = await withUserContext(pool, ownerA, (db) =>
      db.query("UPDATE businesses SET name = 'Hacked' WHERE owner_id = $1", [
        ownerB,
      ]),
    );
    expect(updated.rowCount).toBe(0);
  });

  it("does not let an owner delete another owner's shop", async () => {
    const deleted = await withUserContext(pool, ownerA, (db) =>
      db.query("DELETE FROM businesses WHERE owner_id = $1", [ownerB]),
    );
    expect(deleted.rowCount).toBe(0);
  });
});
