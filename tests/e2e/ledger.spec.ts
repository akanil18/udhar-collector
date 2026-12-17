import { expect, test } from "@playwright/test";
import { addCustomer, CUSTOMER_PAGE, signUpOwner } from "./support";

test.describe("customer ledger", () => {
  test.beforeEach(async ({ page }) => {
    await signUpOwner(page);
    await addCustomer(page, "Ramesh Kumar", "9876511111");
    await expect(page).toHaveURL(CUSTOMER_PAGE);
  });

  test("a bill with items, then a payment, keeps the due right", async ({
    page,
  }) => {
    const due = page.getByTestId("due-amount");
    await expect(due).toHaveText("₹0");

    await page.getByRole("link", { name: "Add bill" }).click();
    await page.getByLabel("Item 1", { exact: true }).fill("Rice");
    await page.getByLabel("Qty").first().fill("2");
    await page.getByLabel("Rate (₹)").first().fill("60");
    await page.getByRole("button", { name: "Add item" }).click();
    await page.getByLabel("Item 2", { exact: true }).fill("Sugar");
    await page.getByLabel("Qty").nth(1).fill("1.5");
    await page.getByLabel("Rate (₹)").nth(1).fill("45");
    await expect(page.getByText("Total ₹187.50")).toBeVisible();
    await page.getByRole("button", { name: "Save bill" }).click();

    await expect(page).toHaveURL(CUSTOMER_PAGE);
    await expect(due).toHaveText("₹187.50");
    await expect(page.getByRole("table")).toContainText("Rice 2 × ₹60");

    await page.getByRole("link", { name: "Record payment" }).click();
    await page.getByLabel("Amount received (₹)").fill("100");
    await page.getByText("UPI", { exact: true }).click();
    await page.getByRole("button", { name: "Save payment" }).click();

    await expect(due).toHaveText("₹87.50");
    await expect(page.getByRole("table")).toContainText("Paid by UPI");
    await expect(
      page.getByRole("link", { name: "Remind on WhatsApp" }),
    ).toHaveAttribute("href", /^https:\/\/wa\.me\/919876511111\?text=/);
  });

  test("an owner adds a column and fills it from the quick row", async ({
    page,
  }) => {
    const customerUrl = page.url();
    await page.getByRole("link", { name: "Add or edit columns" }).click();
    await page.getByLabel("Column name").fill("Bill no");
    await page.getByRole("button", { name: "Add column" }).click();
    await expect(
      page.getByRole("list", { name: "Your columns" }),
    ).toContainText("Bill no");

    await page.goto(customerUrl);
    const row = page.getByRole("form", { name: "Add a row" });
    await row.getByLabel("Amount (₹)").fill("250");
    await row.getByLabel("Bill no (optional)").fill("A-17");
    await row.getByRole("button", { name: "Add row" }).click();

    await expect(page.getByTestId("due-amount")).toHaveText("₹250");
    const table = page.getByRole("table");
    await expect(
      table.getByRole("columnheader", { name: "Bill no" }),
    ).toBeVisible();
    await expect(table).toContainText("A-17");
  });

  test("cancelling an entry keeps it visible and removes it from the due", async ({
    page,
  }) => {
    const row = page.getByRole("form", { name: "Add a row" });
    await row.getByLabel("Amount (₹)").fill("500");
    await row.getByRole("button", { name: "Add row" }).click();
    await expect(page.getByTestId("due-amount")).toHaveText("₹500");

    await page.getByText("Cancel", { exact: true }).click();
    await page.getByLabel("Why cancel this entry?").fill("Wrong customer");
    await page.getByRole("button", { name: "Cancel entry" }).click();

    await expect(page.getByTestId("due-amount")).toHaveText("₹0");
    await expect(page.getByText("Cancelled: Wrong customer")).toBeVisible();
  });

  test("a future date is rejected with a clear message", async ({ page }) => {
    const row = page.getByRole("form", { name: "Add a row" });
    await row
      .getByLabel("Date", { exact: true })
      .evaluate((input: HTMLInputElement) => {
        input.removeAttribute("max");
        input.value = "2999-01-01";
      });
    await row.getByLabel("Amount (₹)").fill("10");
    await row.getByRole("button", { name: "Add row" }).click();
    await expect(row.getByRole("alert")).toHaveText(
      "The date cannot be in the future.",
    );
  });

  test("the statement and CSV show the entries", async ({ page, request }) => {
    const row = page.getByRole("form", { name: "Add a row" });
    await row.getByLabel("Amount (₹)").fill("320");
    await row.getByLabel("Note (optional)").fill("Old balance");
    await row.getByRole("button", { name: "Add row" }).click();
    await expect(page.getByTestId("due-amount")).toHaveText("₹320");
    const customerUrl = page.url();

    await page.getByRole("link", { name: "Statement" }).click();
    await expect(
      page.getByRole("heading", { name: "Statement for Ramesh Kumar" }),
    ).toBeVisible();
    await expect(page.getByRole("table")).toContainText("Old balance");

    const csv = await page.request.get(`${customerUrl}/export`);
    expect(csv.status()).toBe(200);
    expect(csv.headers()["content-type"]).toContain("text/csv");
    expect(await csv.text()).toContain("Old balance");

    const anonymous = await request.get(`${customerUrl}/export`, {
      maxRedirects: 0,
    });
    expect(anonymous.status()).not.toBe(200);
  });
});
