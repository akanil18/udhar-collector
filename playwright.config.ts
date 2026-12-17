import { defineConfig } from "@playwright/test";

for (const file of [".env", ".env.local"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // Missing env files are fine; CI supplies real environment variables.
  }
}

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 180_000,
  expect: { timeout: 45_000 },
  webServer: {
    command: `npm run dev -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    // Never reuse a running server: it could be pointed at the real database.
    reuseExistingServer: false,
    env: {
      DATABASE_URL: process.env.DATABASE_URL_TEST ?? "",
      NEXT_DIST_DIR: ".next-e2e",
    },
  },
  use: { baseURL: `http://localhost:${PORT}` },
});
