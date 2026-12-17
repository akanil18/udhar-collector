import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { addCustomer, CUSTOMER_PAGE, signUpOwner } from "./support";

test("the dashboard totals match the customer's page", async ({ page }) => {
  await signUpOwner(page);
  await addCustomer(page, "Ramesh Kumar", "9876511111");
  await expect(page).toHaveURL(CUSTOMER_PAGE);

  const row = page.getByRole("form", { name: "Add a row" });
  await row.getByLabel("Amount (₹)").fill("500");
  await row.getByRole("button", { name: "Add row" }).click();
  await expect(page.getByTestId("due-amount")).toHaveText("₹500");

  await row.getByLabel("Type").selectOption("payment");
  await row.getByLabel("Amount (₹)").fill("200");
  await row.getByRole("button", { name: "Add row" }).click();
  await expect(page.getByTestId("due-amount")).toHaveText("₹300");

  await page.getByRole("link", { name: "Dashboard" }).click();
  const tiles = page.locator("dl").first();
  await expect(tiles).toContainText("Customers owe you₹3001 customer");
  await expect(tiles).toContainText("Collected this month₹200");
  await expect(tiles).toContainText("Given on credit this month₹500");

  const top = page.getByRole("region", { name: "Biggest dues" });
  await expect(top).toContainText("Ramesh Kumar");
  await expect(top).toContainText("₹300");
  await expect(
    page.getByRole("region", { name: "Recent activity" }),
  ).toContainText("Payment on");

  await page.getByText("Show as a table").click();
  await expect(page.getByRole("table")).toContainText("₹500");

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
