import { InMemorySessionRepository } from "@/infrastructure/memory/InMemorySessionRepository";
import { InMemoryUserRepository } from "@/infrastructure/memory/InMemoryUserRepository";
import { randomUUID } from "node:crypto";
import { InMemoryBusinessRepository } from "@/infrastructure/memory/InMemoryBusinessRepository";
import { authRepositoriesContract } from "./contracts/authRepositoriesContract";
import { businessRepositoryContract } from "./contracts/businessRepositoryContract";

authRepositoriesContract("in-memory", async () => ({
  users: new InMemoryUserRepository(),
  sessions: new InMemorySessionRepository(),
}));

businessRepositoryContract("in-memory", async () => ({
  businesses: new InMemoryBusinessRepository(),
  createOwner: async () => randomUUID(),
}));
