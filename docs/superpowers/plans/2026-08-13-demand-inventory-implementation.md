# Demand and Inventory Implementation Plan

**Goal:** Build a working demand and inventory workspace backed by the existing SQLite schema, and provide a one-year dummy-data workbook that can seed the same workflow.

**Architecture:** Reuse the existing `planning_cycles`, `demand_items`, `inventories`, and `open_pos` tables. Add small domain query/summary helpers, JSON route handlers for read/write operations, and a client-side `/planning` workspace with demand and inventory tabs. The workbook mirrors the database concepts so it can be used as an auditable import template.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, sql.js/SQLite, Vitest, `@oai/artifact-tool` for `.xlsx` authoring.

## Global Constraints

- Preserve existing local SQLite architecture; do not introduce Supabase dependencies.
- Keep order calculations in existing domain modules and keep demand/inventory summaries pure and testable.
- Use Korean labels in the user-facing UI.
- Generate a rolling 12-month workbook from 2025-09 through 2026-08.

### Task 1: Demand and inventory domain summaries

**Files:**
- Create: `src/domain/planning/demand-inventory.ts`
- Test: `tests/domain/planning/demand-inventory.test.ts`

- [ ] Write failing tests for monthly demand aggregation, available-stock calculation, and shortage status.
- [ ] Run the focused test and confirm it fails because the summary functions do not exist.
- [ ] Implement pure functions with explicit types and zero-safe calculations.
- [ ] Run the focused test and the existing domain tests.

### Task 2: SQLite query and mutation routes

**Files:**
- Create: `src/db/planning-repository.ts`
- Create: `app/api/planning/route.ts`
- Create: `app/api/planning/demand/route.ts`
- Create: `app/api/planning/inventory/route.ts`
- Test: `tests/db/planning-repository.test.ts`

- [ ] Add repository functions for cycle creation/lookup, demand listing/insert, inventory listing, and Open PO aggregation.
- [ ] Add failing repository tests against an in-memory SQLite database.
- [ ] Implement parameterized SQL and use the existing schema.
- [ ] Expose GET/POST JSON routes with basic validation.
- [ ] Run repository and route-adjacent tests.

### Task 3: Demand and inventory workspace UI

**Files:**
- Modify: `app/planning/page.tsx`
- Modify: `app/globals.css`
- Create: `app/planning/planning-workspace.tsx`

- [ ] Add a cycle selector and demand/inventory tabs.
- [ ] Add demand entry form for OL, SFDC, and Bulk-deal rows.
- [ ] Add monthly demand summary and source badges.
- [ ] Add inventory table with stock components, Open PO, available quantity, and shortage status.
- [ ] Add loading, empty, validation-error, and save-success states.
- [ ] Verify the page at desktop and narrow viewport widths.

### Task 4: One-year dummy-data workbook

**Files:**
- Create: `scripts/build_dummy_data_workbook.mjs`
- Create: `outputs/019ff8b7-90c4-7a00-a168-51a35feade3b/SupaSCM_1년치_더미데이터.xlsx`

- [ ] Create sheets for cycles, items, demand, monthly trend, inventory, open POs, BOM, attachment rates, usage averages, and purchasing rules.
- [ ] Use typed dates/numbers and formulas for available stock, net demand, shortage status, and order amount examples.
- [ ] Render and inspect every sheet, scan for formula errors, and export one final workbook.

### Task 5: Full verification

- [ ] Run `pnpm typecheck`.
- [ ] Run `pnpm test`.
- [ ] Run `pnpm build`.
- [ ] Start the local server and verify `/`, `/planning`, `/planning/new`, `/masters`, and `/approvals` return HTTP 200.
