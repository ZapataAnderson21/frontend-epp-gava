# Global Editable Statuses

## Objective

Standardize status presentation across SIR GAVA administrative tables and enable inline status changes only where existing backend rules, permissions, and side effects are explicit and enforceable.

## Constraints

- Work directly in the existing local `main` checkouts; do not create branches, worktrees, or clones.
- Do not push, deploy, modify production, or overwrite unrelated local changes.
- Preserve database enum values and format labels only in the presentation layer.
- Do not invent transitions. Undefined workflows remain unchanged or visual-only and are reported as pending.
- Keep Tailwind, Lucide, existing routes, table actions, and business permissions.

## Audit findings

- Projects: `active`, `inactive`, and `completed`; the dedicated backend status endpoint is restricted to GERENTE/ADMINISTRADORA and validates inventory-return blockers before inactivation plus task completion before completion.
- Requests: backend enforces the complete transition and permission matrix, including requester-only completion and inventory receipt side effects.
- Purchase orders: `pending`, `authorized`, `delivered`, `cancelled`; current backend accepts status through a generic update and emits notifications, but does not yet validate transitions explicitly.
- Quotations: backend/Prisma use `draft`, `sent`, `approved`, `accepted`, while the frontend currently declares `draft`, `sent`, `accepted`, `rejected`; no transition policy is defined in the backend.
- Monthly evaluations: open/close endpoints and permission-backed confirmation already exist in the detail modal.
- Emergencies and work-clothing tables expose statuses whose changes occur through specialized workflow actions; these are safe for shared visual badges, not generic inline editing.
- Inventory movements and base SSOMA/resource catalogs do not expose a general mutable business status and must not receive artificial controls.

## Delivery

- Strategy: direct local `main`, explicitly required by the user; `exception-ok` for the review-size heuristic because branches and chained delivery are prohibited for this feature.
- Forecast: approximately 900–1,400 authored changed lines across frontend, backend, tests, and this tracker; generated files excluded.
- Route: direct inline under the exact-model-unavailable path because the configured `odd-worker` model `gpt-6.1-luna` is not exposed by this runtime. Scope, test-first evidence, verification, and user-control requirements remain active.
- Existing changes to preserve: frontend `src/modules/Dashboard/Dashboard.tsx`; backend `src/generated/prisma/**` and `.codegraph/`.

## Tasks

- [x] **GES-01 — Establish shared status primitives and semantic palette**
  - Add reusable `StatusBadge` and accessible `EditableStatusBadge` components with the five required semantic variants, compact dropdown behavior, duplicate-request prevention, and optional confirmation.
  - Add focused contract/component tests and shared exports.
  - Checks: `npm run test:status-badges` (3/3 passed); `npm run build` (passed; existing large-chunk warning only); `git diff --check` (passed).
  - Evidence: observed RED with three missing-file failures before implementation and GREEN after adding the shared components and barrel.
  - Commit: `ddbe6e4` (`feat(ui): add shared status badge primitives`).

- [ ] **GES-02 — Migrate Projects with verified status rules**
  - Replace the legacy uppercase solid tag.
  - Allow authorized `active`/`inactive` changes from the table; keep `completed` informational/final in this surface.
  - Confirm inactivation, preserve backend blocker validation, update the row without a full-page reload, and show clear feedback.

- [ ] **GES-03 — Migrate Requests without weakening transitions**
  - Adapt the existing request transition matrix to the shared editable component.
  - Preserve permission-specific destinations, requester-only completion, server validation, inventory side effects, and error rollback/refetch behavior.

- [ ] **GES-04 — Secure and migrate Purchase Order statuses**
  - Add backend-enforced status transitions and a focused status update contract without weakening existing role/permission rules.
  - Use the shared editable badge in global and project-scoped order tables; final states remain informational.
  - Confirm consequential cancellation/delivery transitions and preserve notifications.

- [ ] **GES-05 — Reconcile and migrate Quotation statuses safely**
  - Align frontend presentation values with the actual backend/Prisma enum without changing stored data.
  - Apply shared badges while preserving the current workflow; do not invent a stricter transition graph where none is defined.
  - Record backend transition-policy hardening as pending if current evidence remains insufficient.

- [ ] **GES-06 — Standardize verified operational status surfaces**
  - Apply shared informational badges to Emergencies, Work Clothing dispatches/returns/deliveries, monthly evaluation periods/workers, and purchase-order dashboard summaries.
  - Preserve specialized action buttons, confirmation dialogs, permissions, and side effects rather than replacing them with unsafe generic dropdowns.

- [ ] **GES-07 — Complete the module audit and document intentional exclusions**
  - Confirm which inventory, SSOMA, payroll, and directory views have no mutable business status.
  - Record visual-only, unchanged, and pending workflows without introducing artificial controls.

- [ ] **GES-08 — Run integration and regression validation**
  - Verify semantic colors, valid/invalid transitions, final states, rollback/error handling, filters after updates, accessibility, TypeScript, builds, lint, and focused frontend/backend tests.
  - Record commits, checks, limitations, and the final transition matrix.

## Progress

- Current task: GES-02.
- Running authored line count: 368.
- Next step: migrate the Projects table to the verified active/inactive workflow.
