import type { Clock, PasswordHasher, SessionTokens } from "@/domain/auth/ports";
import type { Password } from "@/domain/auth/Password";

export class FakePasswordHasher implements PasswordHasher {
  async hash(password: Password): Promise<string> {
    return `hashed:${password.value}`;
  }

  async verify(hash: string, password: Password): Promise<boolean> {
    return hash === `hashed:${password.value}`;
  }
}

export class FakeSessionTokens implements SessionTokens {
  private counter = 0;

  generate() {
    const token = `token-${++this.counter}`;
    return { token, tokenHash: this.hash(token) };
  }

  hash(token: string): string {
    return `hash(${token})`;
  }
}

export class FakeClock implements Clock {
  constructor(private current = new Date("2030-01-01T00:00:00Z")) {}

  now(): Date {
    return this.current;
  }

  advanceDays(days: number): void {
    this.current = new Date(this.current.getTime() + days * 86_400_000);
  }
}
