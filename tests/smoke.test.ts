import { describe, expect, it } from "vitest";
import { APP_NAME } from "@/lib/app-name";

describe("test setup", () => {
  it("resolves the @ alias", () => {
    expect(APP_NAME).toBe("Udhaar Autopilot");
  });
});
