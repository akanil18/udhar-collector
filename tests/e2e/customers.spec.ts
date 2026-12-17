import { expect, test, type Page } from "@playwright/test";

const uniqueEmail = () =>
  `owner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@shop.com`;

async function signUpOwner(page: Page) {
  await page.goto("/signup");
  await page.getByLabel("First name").fill("Anil");
  await page.getByLabel("Last name").fill("Kumar");
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.getByLabel("Shop name").fill("Kumar General Store");
  await page.getByLabel("Email").fill(uniqueEmail());
  await page.getByLabel(/^Password/).fill("correct-horse-battery");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function addCustomer(page: Page, name: string, mobile: string) {
  await page.goto("/customers/new");
  await page.getByLabel("Customer name").fill(name);
  await page.getByLabel("Mobile number").fill(mobile);
  await page.getByRole("button", { name: "Add customer" }).click();
}

test.describe("customers", () => {
  test.beforeEach(async ({ page }) => {
    await signUpOwner(page);
  });

  test("the dashboard invites the owner to add a first customer", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Add your first customer" }).click();
    await expect(page).toHaveURL(/\/customers\/new$/);
  });

  test("an owner adds customers and finds them in the list", async ({
    page,
  }) => {
    await addCustomer(page, "Ramesh Kumar", "98765 11111");
    await expect(page).toHaveURL(/\/customers$/);
    await addCustomer(page, "Sunita Devi", "9876522222");

    const list = page.getByRole("list").filter({ hasText: "Ramesh Kumar" });
    await expect(list.getByRole("listitem")).toHaveCount(2);
    await expect(list).toContainText("98765 11111");
    await expect(list.getByRole("listitem").first()).toContainText(
      "Ramesh Kumar",
    );
  });

  test("searching narrows the list by name or mobile", async ({ page }) => {
    await addCustomer(page, "Ramesh Kumar", "9876511111");
    await addCustomer(page, "Sunita Devi", "9123422222");

    await page.getByLabel("Search customers").fill("sun");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByText("Sunita Devi")).toBeVisible();
    await expect(page.getByText("Ramesh Kumar")).toHaveCount(0);

    await page.getByLabel("Search customers").fill("98765");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByText("Ramesh Kumar")).toBeVisible();
    await expect(page.getByText("Sunita Devi")).toHaveCount(0);

    await page.getByLabel("Search customers").fill("nobody");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByText('No customers match "nobody".')).toBeVisible();
  });

  test("a duplicate mobile number is rejected and the form keeps its values", async ({
    page,
  }) => {
    await addCustomer(page, "Ramesh Kumar", "9876511111");
    await addCustomer(page, "Someone Else", "+91 98765 11111");
    await expect(page.locator("form [role=alert]")).toHaveText(
      "A customer with this mobile number already exists.",
    );
    await expect(page.getByLabel("Customer name")).toHaveValue("Someone Else");
  });

  test("an invalid mobile number is rejected", async ({ page }) => {
    await addCustomer(page, "Ramesh Kumar", "12345");
    await expect(page.locator("form [role=alert]")).toHaveText(
      "Enter a valid 10-digit mobile number.",
    );
  });

  test("an owner edits a customer's details", async ({ page }) => {
    await addCustomer(page, "Ramesh Kumar", "9876511111");
    await page.getByRole("link", { name: /Ramesh Kumar/ }).click();
    await page.getByLabel("Customer name").fill("Ramesh K. Sharma");
    await page.getByLabel("Mobile number").fill("9876599999");
    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page).toHaveURL(/\/customers$/);
    await expect(page.getByText("Ramesh K. Sharma")).toBeVisible();
    await expect(page.getByText("98765 99999")).toBeVisible();
  });

  test("an unknown customer shows a not-found page", async ({ page }) => {
    const response = await page.goto(
      "/customers/00000000-0000-0000-0000-000000000000",
    );
    expect(response?.status()).toBe(404);
  });
});

test("one shop cannot open another shop's customer", async ({ browser }) => {
  const first = await browser.newPage();
  await signUpOwner(first);
  await addCustomer(first, "Private Customer", "9876511111");
  await first.getByRole("link", { name: /Private Customer/ }).click();
  await expect(first).toHaveURL(/\/customers\/[0-9a-f-]{36}$/);
  const customerUrl = first.url();

  const second = await browser.newPage();
  await signUpOwner(second);
  const response = await second.goto(customerUrl);
  expect(response?.status()).toBe(404);
  await expect(second.getByText("Private Customer")).toHaveCount(0);
});
