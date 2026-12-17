import { InMemorySessionRepository } from "@/infrastructure/memory/InMemorySessionRepository";
import { InMemoryUserRepository } from "@/infrastructure/memory/InMemoryUserRepository";
import { randomUUID } from "node:crypto";
import { InMemoryCustomerRepository } from "@/infrastructure/memory/InMemoryCustomerRepository";
import { InMemoryBusinessRepository } from "@/infrastructure/memory/InMemoryBusinessRepository";
import { authRepositoriesContract } from "./contracts/authRepositoriesContract";
import { businessRepositoryContract } from "./contracts/businessRepositoryContract";
import { customerRepositoryContract } from "./contracts/customerRepositoryContract";
import { ledgerRepositoryContract } from "./contracts/ledgerRepositoryContract";
import { InMemoryLedgerColumnRepository } from "@/infrastructure/memory/InMemoryLedgerColumnRepository";
import { InMemoryLedgerEntryRepository } from "@/infrastructure/memory/InMemoryLedgerEntryRepository";

authRepositoriesContract("in-memory", async () => ({
  users: new InMemoryUserRepository(),
  sessions: new InMemorySessionRepository(),
}));

businessRepositoryContract("in-memory", async () => ({
  businesses: new InMemoryBusinessRepository(),
  createOwner: async () => randomUUID(),
}));

customerRepositoryContract("in-memory", async () => ({
  customers: new InMemoryCustomerRepository(),
  createBusiness: async () => randomUUID(),
}));

ledgerRepositoryContract("in-memory", async () => ({
  columns: new InMemoryLedgerColumnRepository(),
  entries: new InMemoryLedgerEntryRepository(),
  createShopWithCustomer: async () => ({
    shop: randomUUID(),
    customer: randomUUID(),
  }),
}));
