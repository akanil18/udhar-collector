import type pg from "pg";
import { describe, expect, it, vi } from "vitest";
import { withBusinessContext } from "@/infrastructure/postgres/withUserContext";

describe("withBusinessContext", () => {
  it("refuses anything but a UUID before touching the database", async () => {
    const connect = vi.fn();
    const pool = { connect } as unknown as pg.Pool;
    await expect(
      withBusinessContext(pool, "x'; DROP TABLE users; --", async () => 1),
    ).rejects.toThrow("app.business_id must be a UUID");
    expect(connect).not.toHaveBeenCalled();
  });
});
