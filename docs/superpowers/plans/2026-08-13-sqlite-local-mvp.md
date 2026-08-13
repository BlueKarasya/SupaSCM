# SQLite Local MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local web MVP that stores the current procurement-planning workflow in SQLite, calculates device/option order quantities, and keeps the data-access boundary ready for a future Supabase migration.

**Architecture:** Use Next.js App Router with TypeScript for the local web UI and route handlers. Keep domain calculations in pure functions, persistence behind a repository interface, and implement a SQLite adapter first. The SQLite schema will use portable SQL types and explicit timestamps so the same logical schema can later be migrated to Supabase PostgreSQL.

**Tech Stack:** Next.js, TypeScript, React, Tailwind CSS, SQLite via `sql.js` (SQLite WASM), Vitest, Zod, and a CSV/JSON-first local data entry flow. No real business sample data will be seeded.

## Global Constraints

- The current source folder is not an independent Git repository; work in `C:\Users\Demo\Desktop\SupaSCM` without creating a worktree.
- Do not add real business sample data. Empty states and user-entered data are the default.
- SQLite is the only database for this phase. Use `sql.js` so the local MVP does not require native compilation; do not add Supabase runtime dependencies yet.
- Keep domain calculation code independent of SQLite and Supabase.
- Use Korean UI labels consistent with the PRD and existing workbook.
- Every calculation behavior must have a test written and observed failing before implementation.
- Do not implement external integrations in this phase; provide import/export boundaries only.
- Store database files under `data/`, keep them out of source control, and provide a schema migration script.

---

### Task 1: Scaffold the local web application

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `.gitignore`
- Test: `tests/smoke/app-shell.test.ts`

**Interfaces:**
- Produces a runnable Next.js app with a Korean navigation shell and a `/` dashboard route.
- Exposes npm scripts: `dev`, `build`, `test`, `test:watch`, `db:migrate`.

- [ ] **Step 1: Write the failing app-shell test**

```ts
import { describe, expect, it } from "vitest";
import { appShell } from "../../src/app-shell";

describe("app shell", () => {
  it("exposes the procurement planning navigation", () => {
    expect(appShell.navigation.map((item) => item.label)).toContain("대시보드");
    expect(appShell.navigation.map((item) => item.label)).toContain("발주계획");
  });
});
```

- [ ] **Step 2: Run `npm test -- tests/smoke/app-shell.test.ts` and verify it fails because the project files do not exist.**
- [ ] **Step 3: Create the minimal Next.js/TypeScript files, `src/app-shell.ts`, and the npm scripts.**
- [ ] **Step 4: Run `npm test -- tests/smoke/app-shell.test.ts` and `npm run build`; both must exit with code 0.**

---

### Task 2: Create the portable SQLite schema and repository boundary

**Files:**
- Create: `db/schema.sql`
- Create: `src/db/client.ts`
- Create: `src/db/migrate.ts`
- Create: `src/db/repositories/types.ts`
- Create: `src/db/repositories/sqlite.ts`
- Create: `tests/db/migration.test.ts`
- Modify: `package.json` to add `db:migrate`
- Modify: `.gitignore` to ignore `data/*.sqlite*`

**Interfaces:**
- `openDatabase(path?: string): Database`
- `migrateDatabase(db: Database): void`
- `PlanningRepository` with `listCycles()`, `createCycle(input)`, `getCycle(id)`, and `saveCycleStatus(id, status)`.
- Schema tables include `planning_cycles`, `demand_items`, `inventories`, `open_pos`, `items`, `purchasing_rules`, `bom_items`, `attachment_rates`, `usage_averages`, `purchase_plans`, `approval_requests`, `audit_logs`.

- [ ] **Step 1: Write a failing migration test that opens an in-memory SQLite database and expects `planning_cycles`, `items`, and `purchase_plans` to exist after migration.**
- [ ] **Step 2: Run `npm test -- tests/db/migration.test.ts`; verify it fails because the DB client and schema are missing.**
- [ ] **Step 3: Implement `schema.sql`, `openDatabase`, and `migrateDatabase` with foreign keys enabled and ISO timestamps.**
- [ ] **Step 4: Implement the repository interface and SQLite adapter for planning cycles.**
- [ ] **Step 5: Run the migration test and a manual `npm run db:migrate`; verify the local `data/local.sqlite` file is created without real business rows.**

---

### Task 3: Implement pure procurement calculation rules

**Files:**
- Create: `src/domain/procurement/types.ts`
- Create: `src/domain/procurement/calculate-device-order.ts`
- Create: `src/domain/procurement/calculate-option-order.ts`
- Create: `src/domain/procurement/flex.ts`
- Create: `src/domain/procurement/moq.ts`
- Create: `src/domain/procurement/lead-time.ts`
- Test: `tests/domain/procurement/calculations.test.ts`

**Interfaces:**
- `calculateDeviceOrder(input: DeviceOrderInput): DeviceOrderResult`
- `calculateOptionOrder(input: OptionOrderInput): OptionOrderResult`
- `evaluateFlex(input: FlexInput): FlexResult`
- `applyMoq(quantity: number, moq: number): number`
- `calculateRequiredOrderDate(input: LeadTimeInput): string`

- [ ] **Step 1: Write failing tests for: device net requirement, negative requirement clamped to zero, PRT MOQ rounding, option BOM×attachment-rate calculation, common item aggregation, required option handling, Flex ±20%/±30%, OL zero comparison, and lead-time date back-calculation.**
- [ ] **Step 2: Run `npm test -- tests/domain/procurement/calculations.test.ts`; verify each test fails because the calculation functions do not exist.**
- [ ] **Step 3: Implement the smallest pure functions with explicit decimal/quantity handling and no database imports.**
- [ ] **Step 4: Run the calculation tests and verify all expected quantities and statuses.**
- [ ] **Step 5: Refactor shared MOQ/Flex helpers only after the tests are green.**

Required rules:

```text
availableStock = normalStock - reservedStock - blockedStock
deviceNetRequirement = max(0, demand + safetyStock - availableStock - openPoSupply)
optionLinkedDemand = deviceDemand × bomQuantity × attachmentRate
optionTotalRequirement = optionLinkedDemand + averageUsage + safetyStock + bulkDealQuantity
finalOrder = roundup(netRequirement / moq) × moq
```

---

### Task 4: Add input validation and planning-cycle services

**Files:**
- Create: `src/domain/validation/schemas.ts`
- Create: `src/application/planning-cycle-service.ts`
- Create: `src/application/purchase-plan-service.ts`
- Test: `tests/application/purchase-plan-service.test.ts`

**Interfaces:**
- `createPlanningCycle(input, repository): PlanningCycle`
- `calculatePurchasePlan(cycleId, repository, rules): PurchasePlanRow[]`
- `validatePlanInputs(input): ValidationResult`
- `recordAuditLog(input, repository): void`

- [ ] **Step 1: Write failing service tests for rejecting missing plan month, calculating a plan from repository inputs, and creating an audit record when a final quantity is manually adjusted.**
- [ ] **Step 2: Run the service test and verify it fails because the service modules do not exist.**
- [ ] **Step 3: Implement Zod validation and service orchestration using repository interfaces and pure calculation functions.**
- [ ] **Step 4: Run the service tests and verify the repository receives the expected plan rows and audit event.**

---

### Task 5: Build local API routes and file export boundaries

**Files:**
- Create: `app/api/planning-cycles/route.ts`
- Create: `app/api/planning-cycles/[id]/route.ts`
- Create: `app/api/planning-cycles/[id]/calculate/route.ts`
- Create: `app/api/export/fx-live/route.ts`
- Create: `src/application/export-fx-live.ts`
- Test: `tests/api/planning-routes.test.ts`

**Interfaces:**
- `POST /api/planning-cycles` creates a cycle.
- `GET /api/planning-cycles` lists cycles.
- `GET /api/planning-cycles/:id` returns cycle detail.
- `POST /api/planning-cycles/:id/calculate` calculates and persists a plan.
- `POST /api/export/fx-live` returns an FX-LIVE-compatible CSV download from approved rows.

- [ ] **Step 1: Write failing route/service tests for cycle creation, calculation, and export column names.**
- [ ] **Step 2: Run the tests and verify they fail because the routes and export service are missing.**
- [ ] **Step 3: Implement route handlers with typed JSON responses, validation errors, and HTTP status codes 201/200/400/404.**
- [ ] **Step 4: Implement CSV export with columns `Supplier`, `품목코드`, `품목명`, `발주수량`, `단가`, `통화`, `필요월도`, `승인번호`.**
- [ ] **Step 5: Run route tests and verify generated CSV is deterministic.**

---

### Task 6: Build the local MVP screens

**Files:**
- Create: `app/(workspace)/layout.tsx`
- Create: `app/(workspace)/dashboard/page.tsx`
- Create: `app/(workspace)/planning/page.tsx`
- Create: `app/(workspace)/planning/new/page.tsx`
- Create: `app/(workspace)/masters/page.tsx`
- Create: `app/(workspace)/approvals/page.tsx`
- Create: `src/components/app-sidebar.tsx`
- Create: `src/components/status-badge.tsx`
- Create: `src/components/empty-state.tsx`
- Create: `src/components/metric-card.tsx`
- Create: `src/lib/client-api.ts`
- Test: `tests/ui/navigation.test.tsx`

**Interfaces:**
- Dashboard shows empty-state guidance when no planning cycle exists.
- New planning page creates a cycle and collects the minimum planning-month metadata.
- Planning page displays calculation status, plan rows, MOQ/Flex exceptions, and a calculation action.
- Masters page displays empty editable sections for item, purchasing rule, BOM, attachment rate, and usage average input.
- Approval page displays plan status and approval actions.

- [ ] **Step 1: Write a failing component test for Korean navigation and the empty dashboard state.**
- [ ] **Step 2: Run the component test and verify it fails because the components/pages do not exist.**
- [ ] **Step 3: Implement the layout and screens with accessible labels, form validation messages, loading states, and no sample business data.**
- [ ] **Step 4: Run component tests and `npm run build`; verify the app compiles.**
- [ ] **Step 5: Run the local dev server and manually verify dashboard → new cycle → planning navigation in the browser.**

---

### Task 7: Add local setup, migration, and verification documentation

**Files:**
- Create: `.env.example`
- Create: `README.md`
- Create: `scripts/reset-local-db.ts`
- Create: `tests/e2e/local-mvp.test.ts`
- Modify: `package.json` with `db:reset` and `test:e2e` scripts

**Interfaces:**
- `npm install` installs dependencies.
- `npm run db:migrate` creates the SQLite schema.
- `npm run db:reset` removes only `data/local.sqlite` and recreates it.
- `npm run dev` launches the local UI.
- README documents the future Supabase migration boundary without requiring Supabase now.

- [ ] **Step 1: Write a failing setup test for an empty database reset and the local health page.**
- [ ] **Step 2: Run the setup test and verify it fails because scripts and health route are missing.**
- [ ] **Step 3: Implement reset script, health endpoint, README, and environment template.**
- [ ] **Step 4: Run `npm run db:reset`, `npm test`, and `npm run build`.**
- [ ] **Step 5: Start `npm run dev`, check `/api/health`, and verify the UI at `http://localhost:3000`.**

---

## Verification Checklist

- [ ] Test suite passes with no failures.
- [ ] Production build passes.
- [ ] SQLite migration creates all required tables and no business sample rows.
- [ ] Calculation functions are covered by tests.
- [ ] Flex and MOQ rules are configurable and tested.
- [ ] Empty-state UI works without sample data.
- [ ] FX-LIVE export schema is deterministic.
- [ ] Local app runs at `http://localhost:3000`.
- [ ] No Supabase dependency is required for local MVP.
- [ ] Database access is isolated behind repository interfaces.
