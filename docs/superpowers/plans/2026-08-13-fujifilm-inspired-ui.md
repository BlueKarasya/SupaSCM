# SupaSCM Portal UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the sidebar-heavy local MVP screen with a user-oriented SCM portal inspired by the referenced Fujifilm Business Innovation page.

**Architecture:** Keep the existing Next.js App Router and replace the shared shell with a horizontal global header. Build the dashboard from small React components: hero, process rail, work-category cards, KPI cards, and support panels. Preserve existing routes and calculation code.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS via the existing global stylesheet.

## Global Constraints

- Do not copy Fujifilm logos, images, text, or proprietary assets.
- Use layout and interaction patterns only as visual inspiration.
- Keep all existing tests and SQLite calculation behavior intact.
- Do not add business sample data.
- Korean UI labels are required.

---

### Task 1: Replace shared navigation with portal header

**Files:** Modify `app/components/app-shell.tsx`, `app/globals.css`.

- [ ] Create the horizontal global header and desktop/mobile navigation.
- [ ] Add top utility links for 도움말, 알림, 사용자.
- [ ] Add a compact footer with local workspace status.
- [ ] Keep route links to dashboard, 수요 확인, 발주계획, 예외·승인, 마스터.

### Task 2: Build the portal dashboard composition

**Files:** Modify `app/page.tsx`, `app/globals.css`; Create `app/components/portal-sections.tsx`.

- [ ] Add hero CTA for 새 발주계획 시작.
- [ ] Add process rail for the five-step workflow.
- [ ] Add six 업무 카테고리 cards.
- [ ] Add KPI cards and support panels.
- [ ] Add responsive rules for tablet and mobile.

### Task 3: Align secondary screens

**Files:** Modify `app/planning/page.tsx`, `app/planning/new/page.tsx`, `app/masters/page.tsx`, `app/approvals/page.tsx`.

- [ ] Use consistent page header, breadcrumbs, cards, action buttons, and empty states.
- [ ] Preserve existing links and the no-sample-data rule.

### Task 4: Verify

- [ ] Run `pnpm typecheck`.
- [ ] Run `pnpm test`.
- [ ] Run `pnpm build`.
- [ ] Run the local server and verify `/`, `/planning`, `/planning/new`, `/masters`, `/approvals` return HTTP 200.
