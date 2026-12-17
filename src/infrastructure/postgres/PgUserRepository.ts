import { Email } from "@/domain/auth/Email";
import { EmailAlreadyRegisteredError } from "@/domain/auth/errors";
import type { UserReader, UserWriter } from "@/domain/auth/ports";
import type { User } from "@/domain/auth/User";
import type { Queryable } from "./createPool";

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  created_at: Date;
};

const COLUMNS = "id, email, password_hash, created_at";
const UNIQUE_VIOLATION = "23505";

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: Email.parse(row.email),
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

export class PgUserRepository implements UserReader, UserWriter {
  constructor(private readonly db: Queryable) {}

  async findById(id: string): Promise<User | null> {
    const { rows } = await this.db.query<UserRow>(
      `SELECT ${COLUMNS} FROM users WHERE id = $1`,
      [id],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    const { rows } = await this.db.query<UserRow>(
      `SELECT ${COLUMNS} FROM users WHERE email = $1`,
      [email.value],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }

  async create(input: { email: Email; passwordHash: string }): Promise<User> {
    try {
      const { rows } = await this.db.query<UserRow>(
        `INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING ${COLUMNS}`,
        [input.email.value, input.passwordHash],
      );
      return toUser(rows[0]);
    } catch (error) {
      if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
        throw new EmailAlreadyRegisteredError();
      }
      throw error;
    }
  }
}
