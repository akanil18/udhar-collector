import { InMemorySessionRepository } from "@/infrastructure/memory/InMemorySessionRepository";
import { InMemoryUserRepository } from "@/infrastructure/memory/InMemoryUserRepository";
import { authRepositoriesContract } from "./contracts/authRepositoriesContract";

authRepositoriesContract("in-memory", async () => ({
  users: new InMemoryUserRepository(),
  sessions: new InMemorySessionRepository(),
}));
