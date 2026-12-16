import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("landing page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("states the product in the headline", async ({ page }) => {
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Know who owes you, to the rupee.",
      }),
    ).toBeVisible();
  });

  test("sends visitors to sign up and log in", async ({ page }) => {
    await expect(
      page.getByRole("link", { name: "Start your ledger" }).first(),
    ).toHaveAttribute("href", "/signup");
    await expect(page.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  test("shows the three steps", async ({ page }) => {
    for (const step of [
      "Add a customer",
      "Add their bills",
      "See what they owe",
    ]) {
      await expect(page.getByRole("heading", { name: step })).toBeVisible();
    }
  });

  test("has no accessibility violations", async ({ page }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
