import { randomUUID } from "node:crypto";
import { EmailAlreadyRegisteredError } from "@/domain/auth/errors";
import type { Email } from "@/domain/auth/Email";
import type { NewUser, UserReader, UserWriter } from "@/domain/auth/ports";
import type { User } from "@/domain/auth/User";

export class InMemoryUserRepository implements UserReader, UserWriter {
  private readonly users = new Map<string, User>();

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email.equals(email)) return user;
    }
    return null;
  }

  async create(input: NewUser): Promise<User> {
    if (await this.findByEmail(input.email)) {
      throw new EmailAlreadyRegisteredError();
    }
    const user: User = {
      id: randomUUID(),
      createdAt: new Date(),
      email: input.email,
      passwordHash: input.passwordHash,
      firstName: input.firstName.value,
      lastName: input.lastName.value,
      mobile: input.mobile.value,
    };
    this.users.set(user.id, user);
    return user;
  }
}
