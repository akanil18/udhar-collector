import type pg from "pg";
import { createPool } from "@/infrastructure/postgres/createPool";
import { PgCustomerRepository } from "@/infrastructure/postgres/PgCustomerRepository";
import { PgLedgerColumnRepository } from "@/infrastructure/postgres/PgLedgerColumnRepository";
import { PgLedgerEntryRepository } from "@/infrastructure/postgres/PgLedgerEntryRepository";
import { PgBusinessRepository } from "@/infrastructure/postgres/PgBusinessRepository";
import { PgSessionRepository } from "@/infrastructure/postgres/PgSessionRepository";
import { PgUserRepository } from "@/infrastructure/postgres/PgUserRepository";
import { Argon2PasswordHasher } from "@/infrastructure/security/Argon2PasswordHasher";
import { CryptoSessionTokens } from "@/infrastructure/security/CryptoSessionTokens";
import { SystemClock } from "@/infrastructure/security/SystemClock";
import { requireEnv } from "@/lib/env";
import { AuthService } from "@/services/AuthService";
import { BusinessService } from "@/services/BusinessService";
import { CustomerService } from "@/services/CustomerService";
import { DashboardService } from "@/services/DashboardService";
import { LedgerColumnService } from "@/services/LedgerColumnService";
import { LedgerService } from "@/services/LedgerService";
import { SignUpService } from "@/services/SignUpService";

export const SESSION_LIFETIME_DAYS = 30;

type Services = {
  auth: AuthService;
  business: BusinessService;
  signUp: SignUpService;
  customers: CustomerService;
  columns: LedgerColumnService;
  ledger: LedgerService;
  dashboard: DashboardService;
};

// Only the pool is kept on globalThis, so dev-mode reloads reuse one set of
// connections. Services are cheap to build and always match the current code.
const holder = globalThis as { __pool?: pg.Pool };

function getPool(): pg.Pool {
  holder.__pool ??= createPool(requireEnv("DATABASE_URL"));
  return holder.__pool;
}

/** The only place where concrete classes are chosen and wired together. */
export function getServices(): Services {
  const pool = getPool();
  const auth = new AuthService({
    users: new PgUserRepository(pool),
    sessions: new PgSessionRepository(pool),
    hasher: new Argon2PasswordHasher(),
    tokens: new CryptoSessionTokens(),
    clock: new SystemClock(),
    sessionLifetimeDays: SESSION_LIFETIME_DAYS,
  });
  const business = new BusinessService(new PgBusinessRepository(pool));
  const customerRepository = new PgCustomerRepository(pool);
  const columnRepository = new PgLedgerColumnRepository(pool);
  const entryRepository = new PgLedgerEntryRepository(pool);
  const clock = new SystemClock();
  return {
    auth,
    business,
    signUp: new SignUpService(auth, business),
    customers: new CustomerService(customerRepository),
    columns: new LedgerColumnService(columnRepository),
    ledger: new LedgerService({
      customers: customerRepository,
      columns: columnRepository,
      entries: entryRepository,
      clock,
    }),
    dashboard: new DashboardService({
      customers: customerRepository,
      entries: entryRepository,
      clock,
    }),
  };
}
