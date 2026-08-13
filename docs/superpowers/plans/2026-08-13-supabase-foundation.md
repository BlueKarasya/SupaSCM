# Supabase Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a production-safe Supabase database foundation while keeping the existing SQLite local provider.

**Architecture:** Keep API contracts stable and move provider selection into a server-side planning service. SQLite remains the default; Supabase uses a server-only service-role client and PostgreSQL RPC for the inventory aggregate.

**Tech Stack:** Next.js 15, TypeScript, sql.js/SQLite, Supabase JavaScript client, PostgreSQL migrations, Vitest.

## Global Constraints

- `DATABASE_PROVIDER=sqlite` remains the default when no environment variable is set.
- The current MVP uses `NEXT_PUBLIC_SUPABASE_ANON_KEY`; service-role credentials are not required.
- Supabase RLS is enabled for application tables.
- Existing `/api/planning` and `/api/planning/demand` response/request contracts remain compatible.

---

### Task 1: Supabase schema and environment contract

**Files:**
- Create: `supabase/migrations/001_initial_schema.sql`
- Create: `.env.example`
- Modify: `.gitignore`
- Modify: `package.json`

- [ ] Add the PostgreSQL tables, indexes, constraints, RLS enablement, and inventory RPC.
- [ ] Add non-secret environment variable examples and ignore local env files.
- [ ] Add `@supabase/supabase-js` as a runtime dependency.

### Task 2: Provider selection and Supabase repository

**Files:**
- Create: `src/db/provider.ts`
- Create: `src/db/supabase-client.ts`
- Create: `src/db/supabase-repository.ts`
- Create: `src/db/planning-service.ts`
- Test: `tests/db/provider.test.ts`

- [ ] Write provider-selection tests for SQLite default and Supabase opt-in.
- [ ] Implement server-only Supabase client creation with clear missing-environment errors.
- [ ] Implement Supabase planning cycle, demand insert/list, latest inventory date, and RPC inventory query.
- [ ] Implement a planning service that delegates to SQLite or Supabase based on `DATABASE_PROVIDER`.

### Task 3: API and health integration

**Files:**
- Modify: `app/api/planning/route.ts`
- Modify: `app/api/planning/demand/route.ts`
- Modify: `app/api/health/route.ts`

- [ ] Replace direct SQLite calls with the provider-neutral planning service.
- [ ] Preserve validation and response shapes.
- [ ] Report the selected provider and whether Supabase configuration is present without exposing secrets.

### Task 4: Documentation and verification

**Files:**
- Create: `docs/SUPABASE_SETUP.md`

- [ ] Document Supabase project setup, migration execution, Vercel environment variables, and provider switching.
- [ ] Run typecheck, tests, production build, and local route checks.
