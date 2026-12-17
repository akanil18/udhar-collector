import pg from "pg";

export type Queryable = Pick<pg.Pool, "query">;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/** Remote databases must use verified SSL; a local one (CI, dev) has none. */
export function secureConnectionString(connectionString: string): string {
  const url = new URL(connectionString);
  if (LOCAL_HOSTS.has(url.hostname)) return connectionString;
  url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}

export function createPool(connectionString: string): pg.Pool {
  return new pg.Pool({
    connectionString: secureConnectionString(connectionString),
    max: 5,
    // Opening a TLS connection to a remote database is slow, so keep idle ones.
    idleTimeoutMillis: 5 * 60_000,
    keepAlive: true,
  });
}
