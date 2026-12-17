import { randomUUID } from "node:crypto";
import type { SessionReader, SessionWriter } from "@/domain/auth/ports";
import type { Session } from "@/domain/auth/Session";

export class InMemorySessionRepository implements SessionReader, SessionWriter {
  private readonly sessions = new Map<string, Session>();

  async findByTokenHash(tokenHash: string): Promise<Session | null> {
    return this.sessions.get(tokenHash) ?? null;
  }

  async create(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<Session> {
    const session: Session = { id: randomUUID(), ...input };
    this.sessions.set(session.tokenHash, session);
    return session;
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    this.sessions.delete(tokenHash);
  }
}
