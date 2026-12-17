import type pg from "pg";
import type { Queryable } from "./createPool";

/**
 * Runs `work` in a transaction as the limited app_user role, with one setting
 * (e.g. the current user or shop id) visible to row-level security policies.
 */
async function withRlsSetting<T>(
  pool: pg.Pool,
  setting: string,
  value: string,
  work: (db: Queryable) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL ROLE app_user");
    await client.query("SELECT set_config($1, $2, true)", [setting, value]);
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

export function withUserContext<T>(
  pool: pg.Pool,
  userId: string,
  work: (db: Queryable) => Promise<T>,
): Promise<T> {
  return withRlsSetting(pool, "app.user_id", userId, work);
}

export function withBusinessContext<T>(
  pool: pg.Pool,
  businessId: string,
  work: (db: Queryable) => Promise<T>,
): Promise<T> {
  return withRlsSetting(pool, "app.business_id", businessId, work);
}
