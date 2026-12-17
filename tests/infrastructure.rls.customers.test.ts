import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BusinessName } from "@/domain/business/BusinessName";
import { createPool } from "@/infrastructure/postgres/createPool";
import { PgBusinessRepository } from "@/infrastructure/postgres/PgBusinessRepository";
import { PgUserRepository } from "@/infrastructure/postgres/PgUserRepository";
import { withBusinessContext } from "@/infrastructure/postgres/withUserContext";
import { newUser } from "./support/newUser";
import { testDatabaseUrl } from "./support/testDatabase";

const url = testDatabaseUrl();

describe.skipIf(!url)("row-level security on customers", () => {
  const pool = createPool(url ?? "postgresql://unused@localhost/unused");
  let shopA: string;
  let shopB: string;
  let customerB: string;

  beforeAll(async () => {
    await pool.query("TRUNCATE sessions, users CASCADE");
    const users = new PgUserRepository(pool);
    const businesses = new PgBusinessRepository(pool);
    const makeShop = async (label: string) => {
      const owner = await users.create(newUser(`${label}@shop.com`));
      const shop = await businesses.create({
        ownerId: owner.id,
        name: BusinessName.parse(`Shop ${label}`),
      });
      return shop.id;
    };
    shopA = await makeShop("a");
    shopB = await makeShop("b");

    await withBusinessContext(pool, shopA, (db) =>
      db.query(
        "INSERT INTO customers (business_id, name, mobile) VALUES ($1, 'Of A', '9876543210')",
        [shopA],
      ),
    );
    customerB = await withBusinessContext(pool, shopB, async (db) => {
      const { rows } = await db.query(
        "INSERT INTO customers (business_id, name, mobile) VALUES ($1, 'Of B', '9876543210') RETURNING id",
        [shopB],
      );
      return rows[0].id as string;
    });
  });

  afterAll(() => pool.end());

  it("shows a shop only its own customers", async () => {
    const names = await withBusinessContext(pool, shopA, async (db) =>
      (await db.query("SELECT name FROM customers")).rows.map((r) => r.name),
    );
    expect(names).toEqual(["Of A"]);
  });

  it("shows nothing when no shop is set", async () => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SET LOCAL ROLE app_user");
      const { rows } = await client.query("SELECT name FROM customers");
      expect(rows).toEqual([]);
    } finally {
      await client.query("ROLLBACK");
      client.release();
    }
  });

  it("blocks adding a customer to another shop", async () => {
    await expect(
      withBusinessContext(pool, shopA, (db) =>
        db.query(
          "INSERT INTO customers (business_id, name, mobile) VALUES ($1, 'Fake', '9000000001')",
          [shopB],
        ),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("does not let a shop change another shop's customer", async () => {
    const result = await withBusinessContext(pool, shopA, (db) =>
      db.query("UPDATE customers SET name = 'Hacked' WHERE id = $1", [
        customerB,
      ]),
    );
    expect(result.rowCount).toBe(0);
  });

  it("does not allow deleting customers at all", async () => {
    await expect(
      withBusinessContext(pool, shopA, (db) =>
        db.query("DELETE FROM customers"),
      ),
    ).rejects.toThrow(/permission denied/);
  });
});
