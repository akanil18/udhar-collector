import { hash, verify } from "@node-rs/argon2";
import type { PasswordHasher } from "@/domain/auth/ports";
import type { Password } from "@/domain/auth/Password";

// Value of the library's Algorithm.Argon2id (a const enum we cannot import).
const ARGON2ID = 2;

export class Argon2PasswordHasher implements PasswordHasher {
  async hash(password: Password): Promise<string> {
    return hash(password.value, { algorithm: ARGON2ID });
  }

  async verify(storedHash: string, password: Password): Promise<boolean> {
    try {
      return await verify(storedHash, password.value);
    } catch {
      return false;
    }
  }
}
