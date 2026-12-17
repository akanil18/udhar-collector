import type pg from "pg";
import type { Queryable } from "./createPool";
import { isUuid } from "./pgErrors";

type RlsSetting = "app.user_id" | "app.business_id";

/**
 * Runs `work` in a transaction as the limited app_user role, with one setting
 * (e.g. the current user or shop id) visible to row-level security policies.
 */
async function withRlsSetting<T>(
  pool: pg.Pool,
  setting: RlsSetting,
  value: string,
  work: (db: Queryable) => Promise<T>,
): Promise<T> {
  // The id is written into the SQL so setup takes one round trip, not three;
  // only a well-formed UUID is ever allowed in.
  if (!isUuid(value)) throw new Error(`${setting} must be a UUID`);
  const client = await pool.connect();
  try {
    await client.query(
      `BEGIN; SET LOCAL ROLE app_user; SELECT set_config('${setting}', '${value}', true);`,
    );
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
