import type { SessionReader, SessionWriter } from "@/domain/auth/ports";
import type { Session } from "@/domain/auth/Session";
import type { Queryable } from "./createPool";

type SessionRow = {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
};

const COLUMNS = "id, user_id, token_hash, expires_at";

function toSession(row: SessionRow): Session {
  return {
    id: row.id,
    userId: row.user_id,
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
  };
}

export class PgSessionRepository implements SessionReader, SessionWriter {
  constructor(private readonly db: Queryable) {}

  async findByTokenHash(tokenHash: string): Promise<Session | null> {
    const { rows } = await this.db.query<SessionRow>(
      `SELECT ${COLUMNS} FROM sessions WHERE token_hash = $1`,
      [tokenHash],
    );
    return rows[0] ? toSession(rows[0]) : null;
  }

  async create(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<Session> {
    const { rows } = await this.db.query<SessionRow>(
      `INSERT INTO sessions (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
      [input.userId, input.tokenHash, input.expiresAt],
    );
    return toSession(rows[0]);
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    await this.db.query("DELETE FROM sessions WHERE token_hash = $1", [
      tokenHash,
    ]);
  }
}
