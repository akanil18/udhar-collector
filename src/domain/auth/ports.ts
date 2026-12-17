import type { Email } from "./Email";
import type { Password } from "./Password";
import type { Mobile } from "../shared/Mobile";
import type { PersonName } from "../shared/PersonName";
import type { Session } from "./Session";
import type { User } from "./User";

export type NewUser = {
  email: Email;
  passwordHash: string;
  firstName: PersonName;
  lastName: PersonName;
  mobile: Mobile;
};

export interface UserReader {
  findById(id: string): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
}

export interface UserWriter {
  /** Throws EmailAlreadyRegisteredError if the email is taken. */
  create(input: NewUser): Promise<User>;
}

export interface SessionReader {
  findByTokenHash(tokenHash: string): Promise<Session | null>;
}

export interface SessionWriter {
  create(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<Session>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
}

export interface PasswordHasher {
  hash(password: Password): Promise<string>;
  verify(hash: string, password: Password): Promise<boolean>;
}

export interface SessionTokens {
  generate(): { token: string; tokenHash: string };
  hash(token: string): string;
}

export interface Clock {
  now(): Date;
}
