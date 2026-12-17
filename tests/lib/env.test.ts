import { afterEach, describe, expect, it } from "vitest";
import { requireEnv } from "@/lib/env";

describe("requireEnv", () => {
  afterEach(() => {
    delete process.env.SOME_TEST_VAR;
  });

  it("returns the value when set", () => {
    process.env.SOME_TEST_VAR = "value";
    expect(requireEnv("SOME_TEST_VAR")).toBe("value");
  });

  it("names the missing variable", () => {
    expect(() => requireEnv("SOME_TEST_VAR")).toThrow(/SOME_TEST_VAR/);
  });
});
