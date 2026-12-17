import pg from "pg";

export type Queryable = Pick<pg.Pool, "query">;

export function createPool(connectionString: string): pg.Pool {
  const url = new URL(connectionString);
  url.searchParams.set("sslmode", "verify-full");
  return new pg.Pool({ connectionString: url.toString(), max: 5 });
}
