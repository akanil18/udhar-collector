import { Email } from "@/domain/auth/Email";
import {
  InvalidCredentialsError,
  InvalidEmailError,
  WeakPasswordError,
} from "@/domain/auth/errors";
import { Password } from "@/domain/auth/Password";
import type {
  Clock,
  PasswordHasher,
  SessionReader,
  SessionTokens,
  SessionWriter,
  UserReader,
  UserWriter,
} from "@/domain/auth/ports";
import type { User } from "@/domain/auth/User";

type AuthDependencies = {
  users: UserReader & UserWriter;
  sessions: SessionReader & SessionWriter;
  hasher: PasswordHasher;
  tokens: SessionTokens;
  clock: Clock;
  sessionLifetimeDays: number;
};

export type LoginResult = { token: string; expiresAt: Date; user: User };

const DAY_MS = 86_400_000;

export class AuthService {
  private dummyHash: Promise<string> | null = null;

  constructor(private readonly deps: AuthDependencies) {}

  async register(rawEmail: string, rawPassword: string): Promise<User> {
    const email = Email.parse(rawEmail);
    const password = Password.parse(rawPassword);
    const passwordHash = await this.deps.hasher.hash(password);
    return this.deps.users.create({ email, passwordHash });
  }

  async login(rawEmail: string, rawPassword: string): Promise<LoginResult> {
    const { email, password } = this.parseCredentials(rawEmail, rawPassword);
    const user = await this.deps.users.findByEmail(email);

    // Verify against a dummy hash for unknown emails so timing does not reveal them.
    const hash = user ? user.passwordHash : await this.getDummyHash();
    const matches = await this.deps.hasher.verify(hash, password);
    if (!user || !matches) throw new InvalidCredentialsError();

    const { token, tokenHash } = this.deps.tokens.generate();
    const expiresAt = new Date(
      this.deps.clock.now().getTime() + this.deps.sessionLifetimeDays * DAY_MS,
    );
    await this.deps.sessions.create({ userId: user.id, tokenHash, expiresAt });
    return { token, expiresAt, user };
  }

  async authenticate(token: string): Promise<User | null> {
    const session = await this.deps.sessions.findByTokenHash(
      this.deps.tokens.hash(token),
    );
    if (!session || session.expiresAt <= this.deps.clock.now()) return null;
    return this.deps.users.findById(session.userId);
  }

  async logout(token: string): Promise<void> {
    await this.deps.sessions.deleteByTokenHash(this.deps.tokens.hash(token));
  }

  private parseCredentials(rawEmail: string, rawPassword: string) {
    try {
      return {
        email: Email.parse(rawEmail),
        password: Password.parse(rawPassword),
      };
    } catch (error) {
      if (
        error instanceof InvalidEmailError ||
        error instanceof WeakPasswordError
      ) {
        throw new InvalidCredentialsError();
      }
      throw error;
    }
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= this.deps.hasher.hash(Password.parse("dummy-password"));
    return this.dummyHash;
  }
}
