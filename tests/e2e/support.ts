import { expect, type Page } from "@playwright/test";

export const uniqueEmail = () =>
  `owner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@shop.com`;

export async function signUpOwner(page: Page) {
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

export async function addCustomer(page: Page, name: string, mobile: string) {
  await page.goto("/customers/new");
  await page.getByLabel("Customer name").fill(name);
  await page.getByLabel("Mobile number").fill(mobile);
  await page.getByRole("button", { name: "Add customer" }).click();
}

export const CUSTOMER_PAGE = /\/customers\/[0-9a-f-]{36}$/;
