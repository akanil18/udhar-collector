import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "correct-horse-battery";
const uniqueEmail = () =>
  `owner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@shop.com`;

async function signUp(page: Page, email: string) {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
}

async function logOut(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/");
}

async function nameShop(page: Page, name: string) {
  await expect(page).toHaveURL(/\/setup$/);
  await page.getByLabel("Shop name").fill(name);
  await page.getByRole("button", { name: "Open my ledger" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("an owner can sign up, name a shop, log out and log back in", async ({
  page,
}) => {
  const email = uniqueEmail();
  await signUp(page, email);
  await nameShop(page, "Sharma General Store");
  await expect(
    page.getByRole("heading", { name: "Sharma General Store" }),
  ).toBeVisible();

  await logOut(page);

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: "Sharma General Store" }),
  ).toBeVisible();
});

test("visitors who are not logged in are sent to the login page", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});

test("a wrong password is rejected with a clear message", async ({ page }) => {
  const email = uniqueEmail();
  await signUp(page, email);
  await nameShop(page, "Test Shop");
  await logOut(page);

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.locator("form [role=alert]")).toHaveText(
    "Email or password is wrong.",
  );
});

test("signing up twice with the same email is rejected", async ({ page }) => {
  const email = uniqueEmail();
  await signUp(page, email);
  await nameShop(page, "Test Shop");
  await logOut(page);

  await signUp(page, email);
  await expect(page.locator("form [role=alert]")).toHaveText(
    "An account with this email already exists.",
  );
});

test("a short password is rejected", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(uniqueEmail());
  await page.getByLabel(/^Password/).fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("form [role=alert]")).toHaveText(
    "Use a password of 8 to 128 characters.",
  );
});
