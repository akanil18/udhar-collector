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

## Phase 4: Products, bills and payments

**Goal:** the core ledger.

- Domain: `Money`, `Product`, `Bill`, `BillItem`, `Payment`, `LedgerCalculator`.
- Product catalog (name, sale price, cost price).
- Customer page: total due, bills sorted by date (newest first) with their items, new bill, record payment.
- Bills pick items from the catalog; quantities and optional manual discount.

**Tests:** `Money` and `LedgerCalculator` thoroughly (rounding, part-payments, overpayment); service tests; contract tests; Playwright full flow: add bill, record payment, due updates.
**Done when:** the due on a customer is always correct and every bill is visible in one place.

## Phase 5: Dashboard

**Goal:** the owner sees the state of the shop at a glance.

- Total outstanding, collected this month, overdue count, top customers by due.
- Simple trend chart.

**Tests:** query/service unit tests with fixed dates; Playwright smoke.
**Done when:** dashboard numbers match the customer pages.

## Phase 6: Owner business page

**Goal:** profit and smarter discounts.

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
