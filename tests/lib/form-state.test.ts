import { describe, expect, it } from "vitest";
import { textValues } from "@/lib/form-state";

describe("textValues", () => {
  it("keeps text fields", () => {
    const form = new FormData();
    form.set("name", "Ramesh");
    form.set("mobile", "9876543210");
    expect(textValues(form)).toEqual({ name: "Ramesh", mobile: "9876543210" });
  });

  it("never includes the password", () => {
    const form = new FormData();
    form.set("email", "a@shop.com");
    form.set("password", "secret-value");
    expect(textValues(form)).toEqual({ email: "a@shop.com" });
  });

  it("leaves out files", () => {
    const form = new FormData();
    form.set("photo", new File(["x"], "x.png"));
    expect(textValues(form)).toEqual({});
  });
});
