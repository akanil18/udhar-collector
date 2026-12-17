import { afterEach, describe, expect, it, vi } from "vitest";
import { InvalidCredentialsError } from "@/domain/auth/errors";
import { toErrorMessage } from "@/lib/action-error";

describe("toErrorMessage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the message of a domain error", () => {
    expect(toErrorMessage(new InvalidCredentialsError())).toBe(
      "Email or password is wrong.",
    );
  });

  it("hides unexpected errors behind a generic message and logs them", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const message = toErrorMessage(
      new Error("connection refused: secret-host"),
    );
    expect(message).not.toContain("secret-host");
    expect(log).toHaveBeenCalledOnce();
  });
});
