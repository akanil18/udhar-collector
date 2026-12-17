import { loadEnv } from "vite";

const endpointOf = (url: string) =>
  new URL(url).hostname.split(".")[0].replace("-pooler", "");

/** The test database URL, or null when none is configured. */
export function testDatabaseUrl(): string | null {
  const env = { ...loadEnv("test", process.cwd(), ""), ...process.env };
  const url = env.DATABASE_URL_TEST;
  if (!url) return null;

  for (const key of ["DATABASE_URL", "DATABASE_URL_UNPOOLED"]) {
    const other = env[key];
    if (other && endpointOf(other) === endpointOf(url)) {
      throw new Error(
        `DATABASE_URL_TEST points at the same database as ${key}.`,
      );
    }
  }
  return url;
}
