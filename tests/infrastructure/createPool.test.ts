import { describe, expect, it } from "vitest";
import { secureConnectionString } from "@/infrastructure/postgres/createPool";

describe("secureConnectionString", () => {
  it("requires verified SSL for remote databases", () => {
    const url = new URL(
      secureConnectionString(
        "postgresql://u:p@ep-x.neon.tech/db?sslmode=require",
      ),
    );
    expect(url.searchParams.get("sslmode")).toBe("verify-full");
  });

  it.each(["localhost", "127.0.0.1"])("leaves SSL alone for %s", (host) => {
    const input = `postgresql://u:p@${host}:5432/db`;
    expect(secureConnectionString(input)).toBe(input);
  });
});
