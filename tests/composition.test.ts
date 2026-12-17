import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getServices } from "@/composition";

describe("getServices", () => {
  const original = process.env.DATABASE_URL;

  beforeEach(() => {
    // The pool connects lazily, so a local address is enough to wire services.
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/unused";
  });

  afterEach(() => {
    process.env.DATABASE_URL = original;
  });

  it("provides every service the app uses", () => {
    expect(Object.keys(getServices()).sort()).toEqual([
      "auth",
      "business",
      "columns",
      "customers",
      "dashboard",
      "ledger",
      "signUp",
    ]);
  });

  it("returns a complete set even after an earlier call", () => {
    getServices();
    expect(getServices().customers).toBeDefined();
  });
});
