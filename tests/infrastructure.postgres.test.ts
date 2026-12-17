import { afterAll } from "vitest";
import { BusinessName } from "@/domain/business/BusinessName";
import { createPool } from "@/infrastructure/postgres/createPool";
import { PgCustomerRepository } from "@/infrastructure/postgres/PgCustomerRepository";
import { PgBusinessRepository } from "@/infrastructure/postgres/PgBusinessRepository";
import { PgSessionRepository } from "@/infrastructure/postgres/PgSessionRepository";
import { PgUserRepository } from "@/infrastructure/postgres/PgUserRepository";
import { authRepositoriesContract } from "./contracts/authRepositoriesContract";
import { businessRepositoryContract } from "./contracts/businessRepositoryContract";
import { customerRepositoryContract } from "./contracts/customerRepositoryContract";
import { ledgerRepositoryContract } from "./contracts/ledgerRepositoryContract";
import { PgLedgerColumnRepository } from "@/infrastructure/postgres/PgLedgerColumnRepository";
import { PgLedgerEntryRepository } from "@/infrastructure/postgres/PgLedgerEntryRepository";
import { CustomerName } from "@/domain/customer/CustomerName";
import { Mobile } from "@/domain/shared/Mobile";
import { newUser } from "./support/newUser";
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
        (await users.create(newUser(`owner${++counter}@shop.com`))).id,
    };
  });

  customerRepositoryContract("postgres", async () => {
    await pool.query("TRUNCATE sessions, users CASCADE");
    const users = new PgUserRepository(pool);
    const businesses = new PgBusinessRepository(pool);
    let counter = 0;
    return {
      customers: new PgCustomerRepository(pool),
      createBusiness: async () => {
        const owner = await users.create(newUser(`shop${++counter}@shop.com`));
        return (
          await businesses.create({
            ownerId: owner.id,
            name: BusinessName.parse(`Shop ${counter}`),
          })
        ).id;
      },
    };
  });

  ledgerRepositoryContract("postgres", async () => {
    await pool.query("TRUNCATE sessions, users CASCADE");
    const users = new PgUserRepository(pool);
    const businesses = new PgBusinessRepository(pool);
    const customers = new PgCustomerRepository(pool);
    let counter = 0;
    return {
      columns: new PgLedgerColumnRepository(pool),
      entries: new PgLedgerEntryRepository(pool),
      createShopWithCustomer: async () => {
        counter += 1;
        const owner = await users.create(newUser(`ledger${counter}@shop.com`));
        const shop = await businesses.create({
          ownerId: owner.id,
          name: BusinessName.parse(`Shop ${counter}`),
        });
        const customer = await customers.create(shop.id, {
          name: CustomerName.parse("Ramesh"),
          mobile: Mobile.parse("9876543210"),
        });
        return { shop: shop.id, customer: customer.id };
      },
    };
  });
}
