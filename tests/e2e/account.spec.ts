import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "correct-horse-battery";
const uniqueEmail = () =>
  `owner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@shop.com`;

type Details = { email: string; mobile?: string; password?: string };

async function fillSignUp(page: Page, details: Details) {
  await page.goto("/signup");
  await page.getByLabel("First name").fill("Anil");
  await page.getByLabel("Last name").fill("Kumar");
  await page.getByLabel("Mobile number").fill(details.mobile ?? "98765 43210");
  await page.getByLabel("Shop name").fill("Kumar General Store");
  await page.getByLabel("Email").fill(details.email);
  await page.getByLabel(/^Password/).fill(details.password ?? PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
}

async function signUp(page: Page, email: string) {
  await fillSignUp(page, { email });
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function logOut(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/");
}

async function logIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("an owner signs up with their details and shop, then logs out and back in", async ({
  page,
}) => {
  const email = uniqueEmail();
  await signUp(page, email);
  await expect(
    page.getByRole("heading", { name: "Kumar General Store" }),
  ).toBeVisible();
  await expect(page.getByText("Anil Kumar")).toBeVisible();

  await logOut(page);
  await logIn(page, email, PASSWORD);
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("the login page asks only for email and password", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByLabel("First name")).toHaveCount(0);
  await expect(page.getByLabel("Shop name")).toHaveCount(0);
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
  await logOut(page);

  await logIn(page, email, "not-the-password");
  await expect(page.locator("form [role=alert]")).toHaveText(
    "Email or password is wrong.",
  );
});

test("signing up twice with the same email is rejected", async ({ page }) => {
  const email = uniqueEmail();
  await signUp(page, email);
  await logOut(page);

  await fillSignUp(page, { email });
  await expect(page.locator("form [role=alert]")).toHaveText(
    "An account with this email already exists.",
  );
});

test("a short password is rejected", async ({ page }) => {
  await fillSignUp(page, { email: uniqueEmail(), password: "short" });
  await expect(page.locator("form [role=alert]")).toHaveText(
    "Use a password of 8 to 128 characters.",
  );
});

test("a bad mobile number is rejected and the other details are kept", async ({
  page,
}) => {
  const email = uniqueEmail();
  await fillSignUp(page, { email, mobile: "12345" });
  await expect(page.locator("form [role=alert]")).toHaveText(
    "Enter a valid 10-digit mobile number.",
  );
  await expect(page.getByLabel("First name")).toHaveValue("Anil");
  await expect(page.getByLabel("Shop name")).toHaveValue("Kumar General Store");
  await expect(page.getByLabel("Email")).toHaveValue(email);
  await expect(page.getByLabel(/^Password/)).toHaveValue("");
});
