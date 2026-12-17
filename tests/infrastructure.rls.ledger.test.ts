import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BusinessName } from "@/domain/business/BusinessName";
import { createPool } from "@/infrastructure/postgres/createPool";
import { PgBusinessRepository } from "@/infrastructure/postgres/PgBusinessRepository";
import { PgUserRepository } from "@/infrastructure/postgres/PgUserRepository";
import { withBusinessContext } from "@/infrastructure/postgres/withUserContext";
import { newUser } from "./support/newUser";
import { testDatabaseUrl } from "./support/testDatabase";

const url = testDatabaseUrl();

describe.skipIf(!url)("row-level security on the ledger", () => {
  const pool = createPool(url ?? "postgresql://unused@localhost/unused");
  let shopA: string;
  let shopB: string;
  let customerB: string;
  let entryB: string;

  const asShop = <T>(
    shop: string,
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> =>
    withBusinessContext(
      pool,
      shop,
      async (db) => (await db.query(sql, params)).rows,
    );

  beforeAll(async () => {
    await pool.query("TRUNCATE sessions, users CASCADE");
    const users = new PgUserRepository(pool);
    const businesses = new PgBusinessRepository(pool);
    const makeShop = async (label: string) => {
      const owner = await users.create(newUser(`ledger-${label}@shop.com`));
      return (
        await businesses.create({
          ownerId: owner.id,
          name: BusinessName.parse(`Shop ${label}`),
        })
      ).id;
    };
    shopA = await makeShop("a");
    shopB = await makeShop("b");

    [{ id: customerB }] = await asShop<{ id: string }>(
      shopB,
      "INSERT INTO customers (business_id, name, mobile) VALUES ($1, 'Of B', '9876543210') RETURNING id",
      [shopB],
    );
    [{ id: entryB }] = await asShop<{ id: string }>(
      shopB,
      `INSERT INTO ledger_entries (business_id, customer_id, kind, amount_paise, entry_date)
       VALUES ($1, $2, 'bill', 5000, '2030-03-01') RETURNING id`,
      [shopB, customerB],
    );
    await asShop(
      shopB,
      `INSERT INTO bill_items (business_id, entry_id, line, name, quantity_milli, rate_paise, amount_paise)
       VALUES ($1, $2, 0, 'Rice', 1000, 5000, 5000)`,
      [shopB, entryB],
    );
    await asShop(
      shopB,
      "INSERT INTO ledger_columns (business_id, name, type, position) VALUES ($1, 'Secret', 'text', 1)",
      [shopB],
    );
  });

  afterAll(() => pool.end());

  it("hides another shop's entries, items and columns", async () => {
    expect(await asShop(shopA, "SELECT id FROM ledger_entries")).toEqual([]);
    expect(await asShop(shopA, "SELECT id FROM bill_items")).toEqual([]);
    expect(await asShop(shopA, "SELECT id FROM ledger_columns")).toEqual([]);
    expect(await asShop(shopB, "SELECT id FROM ledger_entries")).toHaveLength(
      1,
    );
  });

  it("blocks writing an entry into another shop", async () => {
    await expect(
      asShop(
        shopA,
        `INSERT INTO ledger_entries (business_id, customer_id, kind, amount_paise, entry_date)
         VALUES ($1, $2, 'bill', 100, '2030-03-01')`,
        [shopB, customerB],
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("blocks pointing an entry at another shop's customer", async () => {
    await expect(
      asShop(
        shopA,
        `INSERT INTO ledger_entries (business_id, customer_id, kind, amount_paise, entry_date)
         VALUES ($1, $2, 'bill', 100, '2030-03-01')`,
        [shopA, customerB],
      ),
    ).rejects.toThrow(/foreign key/);
  });

  it("never lets an amount be edited, even by its own shop", async () => {
    await expect(
      asShop(
        shopB,
        "UPDATE ledger_entries SET amount_paise = 1 WHERE id = $1",
        [entryB],
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("does not allow deleting entries or items", async () => {
    await expect(asShop(shopB, "DELETE FROM ledger_entries")).rejects.toThrow(
      /permission denied/,
    );
    await expect(asShop(shopB, "DELETE FROM bill_items")).rejects.toThrow(
      /permission denied/,
    );
  });

  it("does not let one shop cancel another shop's entry", async () => {
    const changed = await withBusinessContext(pool, shopA, (db) =>
      db.query(
        "UPDATE ledger_entries SET cancelled_at = now(), cancel_reason = 'x' WHERE id = $1",
        [entryB],
      ),
    );
    expect(changed.rowCount).toBe(0);
  });
});
