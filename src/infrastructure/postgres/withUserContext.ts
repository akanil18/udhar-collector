import type pg from "pg";
import type { Queryable } from "./createPool";

/**
 * Runs `work` in a transaction as the limited app_user role, with the current
 * user id visible to row-level security policies.
 */
export async function withUserContext<T>(
  pool: pg.Pool,
  userId: string,
  work: (db: Queryable) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL ROLE app_user");
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
