# Build plan

Rules and architecture: see `CLAUDE.md`. One phase at a time; each ends with tests passing and a short review.

## Phase 0: Foundation

**Goal:** an empty but disciplined project.

- Next.js + TypeScript strict + Tailwind, ESLint, Prettier.
- Folder layers from `CLAUDE.md`. Path aliases.
- Vitest and Playwright configured with one passing sample test each.
- Neon Postgres project, `.env.example`, `migrations/` folder.
- CI: lint, typecheck, test on every push.

**Done when:** `npm run lint && npm run typecheck && npm test` pass in CI.

## Phase 1: Design system and landing page

**Goal:** a crystal-simple public page that explains the product and sends people to sign up.

- Design direction decided first (using `frontend-design`); colour themes are picked from https://colors.elwyn.co/. One accent colour, one font family, generous whitespace, light theme. Tokens live in one file.
- Core components: Button, Input, Card, Logo, Container.
- Landing page: hero (one line + one button), three steps ("Add customers, add bills, see who owes"), three benefits, final call to action, footer. English, short sentences.
- Sign up and Log in buttons link to routes built in Phase 2.

**Tests:** component tests for Button and Input; Playwright check that the page loads and the CTA works; accessibility check.
**Done when:** you approve colours, font and copy on a desktop and a phone screenshot.

## Phase 2: Authentication and shop setup

**Goal:** an owner can sign in and land in their own shop.

- Own accounts: email and password sign-up and login (argon2id hashing, database-backed sessions in a secure cookie).
- Protected routes (middleware). Log out.
- First login asks for shop name, creates `businesses`.
- Migrations: `users`, `sessions`, `businesses`, limited app role, RLS helper.

**Tests:** auth guard unit tests; RLS test (user A cannot read user B's shop); Playwright for redirect when logged out.
**Done when:** a new user signs in, names a shop, and sees an empty app shell.

## Phase 3: Customers

**Goal:** the owner manages customers.

- Domain: `Customer`, `Mobile` value object, `CustomerRepository` interface, `CustomerService`.
- Postgres and in-memory repositories (shared contract tests).
- Pages: customer list with search, add and edit customer (name, mobile).
- Mobile unique per shop with a clear error.

**Tests:** value object and service unit tests; repository contract suite; RLS; Playwright add-and-find customer.
**Done when:** customers can be added, searched and edited, and duplicates are rejected.

## Phase 4: Customer ledger sheet (custom columns and rows)

**Goal:** each customer has a sheet where the owner adds rows and their own columns, while the due amount stays exactly correct.

**Design (researched; see decision notes below)**

- Fixed core columns that cannot be removed: **Date**, **Type** (bill = customer owes, payment = customer paid) and **Amount** (money, whole paise). Only these affect the due.
- Owner-defined extra columns: text, number or date (for example Item, Qty, Rate, Note). Name and order are editable. Removing a column hides it; the data is kept.
- Rows are entries. Due = sum(bills) − sum(payments), calculated from the Amount column only.
- Storage: one `ledger_entries` table with typed core columns plus one `jsonb` column for custom values keyed by column id (so renaming a column never breaks old rows). Column definitions live in `ledger_columns`. Both carry `business_id` and row-level security.
- Column types are classes behind one `ColumnType` interface, so a new type is a new class, not an edit to an if-chain.
- Limits: up to 10 custom columns per shop, text up to 200 characters.
- Rows are never silently edited: a change or removal is recorded.

**Decisions:** columns are defined per shop and shared by every customer's sheet; the product catalog moves to Phase 6.

**Also built (from how Khatabook, OkCredit and Vyapar work):**

- Bills with item lines (name, quantity, rate), a live total, and an optional due date with quick "in 7/15/30 days" choices.
- Payments with a mode (cash, UPI, bank, other) and a "full due" shortcut.
- Overdue amount per customer: payments settle the oldest bills first.
- A quick spreadsheet-style "Add row" form on the sheet.
- Cancelling an entry asks for a reason; the row stays visible, struck through. The database only allows the cancel fields to change.
- WhatsApp reminder link with a polite message and the due amount (the owner presses send).
- Printable statement (print or save as PDF) and CSV download.
- Customer list shows each due and overdue, filters "only those who owe" and sorts by highest due.

**Tests:** `Money`, `LedgerCalculator` (part-payments, overpayment, rounding), each column type's validation, service tests, repository contract suite, RLS, Playwright: add a column, add rows, see the due update.
**Done when:** the due on a customer is always correct and every row, with its custom columns, is visible in one sheet sorted by date.

## Phase 5: Dashboard

**Goal:** the owner sees the state of the shop at a glance.

- Total outstanding (and customers owing), overdue amount (and customers), collected this month, given on credit this month, advances.
- Six-month chart of billed against collected, with a table view.
- Biggest dues and recent activity, each linking to the customer.

**Tests:** query/service unit tests with fixed dates; Playwright smoke.
**Done when:** dashboard numbers match the customer pages.

## Phase 6: Owner business page

**Goal:** profit and smarter discounts.

- Optional product catalog (sale and cost price) for item-level profit.
- Suppliers, purchases, expenses.
- Profit report by month: sales minus cost of goods minus expenses.
- Repeat-customer insights (visits, total spend).
- Discount rules as classes implementing `DiscountRule` (e.g. loyal-customer percentage); applied when creating a bill, always visible on the bill.

**Tests:** profit calculator and each discount rule in isolation; Playwright for adding a purchase and viewing profit.
**Done when:** the profit figure can be reproduced by hand from the entries.

## Phase 7: Hardening and launch

- Security review, RLS audit, input validation sweep.
- Login rate limiting, email verification, password reset (needs an email service), optional Google login.
- Dedicated login database role so row-level security cannot be bypassed by the connection role.
- Accessibility and performance pass.
- Error pages, empty states, loading states.
- Deploy to Vercel + Neon production; backup plan.

## Phase 8: Voice (separate plan)

Reminders, consent, scheduler, Twilio + LiveKit AI calls, promise tracking. Planned only after Phase 7 ships.
