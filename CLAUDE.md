# Udhaar Autopilot: repo rules

Shop ledger web app (customers, bills, payments, owner business page). Voice calling comes later.
Plan lives in `docs/PLAN.md`. Work one phase at a time.

## Stack

Next.js (App Router) · React · TypeScript (strict) · Tailwind · Postgres on Neon (`pg`, plain SQL migrations via `node-pg-migrate`) · own email/password auth · Zod · Recharts
Tests: Vitest (unit/integration), Playwright (end-to-end). UI language: English only.

## Layers (dependencies point inward only)

```
src/
  app/             routes and pages only; no business logic
  components/      ui/ (generic) and features/ (per module)
  services/        use-cases (BillService, PaymentService ...)
  domain/          entities, value objects, repository interfaces, errors. Pure TypeScript.
  infrastructure/  Postgres repositories implementing domain interfaces
  lib/             small shared helpers (dates, formatting, env)
tests/             mirrors src/; e2e/ for Playwright
migrations/        SQL, one file per change
docs/              PLAN.md, decisions
```

- `domain` imports nothing from other layers or from frameworks.
- `services` depend on repository **interfaces**, never on the database directly.
- Components call services through server actions; they never touch the database.

## OOP and SOLID, applied here

- **S**: one class, one reason to change. `BillService` creates bills; it does not format money or send alerts.
- **O**: new behaviour (e.g. a discount rule) is a new class implementing `DiscountRule`, not an edit to an if-chain.
- **L**: any repository implementation (Postgres or in-memory) must pass the same contract tests.
- **I**: small interfaces (`CustomerReader`, `CustomerWriter`) over one large one.
- **D**: services receive dependencies through the constructor. A single composition root wires them.
- Value objects (`Money`, `Mobile`) validate themselves and are immutable.

## Domain rules

- Money is an integer in paise via `Money`. No floats anywhere.
- Due = sum(bills) − sum(payments). Calculated, never stored or typed in.
- Bills and payments are never silently edited; corrections are recorded.
- Every table has `business_id`; every query filters by it, and Postgres row-level security (RLS) backs that up.
- Customer mobile is unique per business.

## Code style

- Small functions and files. Descriptive names over comments.
- Comment only what the code cannot say (why, not what). Keep comments short.
- No `any`. No dead code. No commented-out code. No TODOs without a phase number.
- Validate all external input with Zod at the boundary.
- Errors are typed domain errors, not strings.

## Testing

- Write the test first for domain and services (TDD).
- Unit: entities, value objects, services with in-memory repositories.
- Contract: one shared suite run against every repository implementation.
- RLS: tests proving shop A cannot read or write shop B.
- E2E (Playwright): one happy path per phase plus key failure paths.
- A phase is not done until `npm run lint`, `npm run typecheck` and `npm test` pass.

## UI

- Use the `frontend-design` skill for any new screen or visual change.
- Tokens only (colours, spacing, type) from the design system; no one-off hex values in components.
- Mobile first. Large tap targets. Plain words, no jargon.
- Accessible: labels, focus states, contrast AA.

## Workflow

- Work directly on `main`.
- Commit often: one small logical step per commit (one value object, one service, one migration, one component, one test file). Each phase should produce many commits.
- Every commit leaves lint, typecheck and tests passing. Tests go in the same commit as the code they cover, or the commit before it.
- Imperative messages, prefixed by phase: `P3: Add Mobile value object`.
- Do not start the next phase until the current one meets its "Done when" list.
- Never commit secrets. Use `.env.local`; keep `.env.example` current.
