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
- Purchase orders: `pending`, `authorized`, `delivered`, `cancelled`; the backend now validates the permitted transition matrix before applying the existing update and notification side effects.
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

- [x] **GES-02 — Migrate Projects with verified status rules**
  - Replace the legacy uppercase solid tag.
  - Allow authorized `active`/`inactive` changes from the table; keep `completed` informational/final in this surface.
  - Confirm inactivation, preserve backend blocker validation, update the row without a full-page reload, and show clear feedback.
  - Checks: status contracts (4/4 at task closure), core toolbar contracts (5/5), and production build passed.
  - Evidence: the table now exposes only `active → inactive` or `inactive → active`; `completed` remains informational. Inactivation requires confirmation and the existing backend endpoint still enforces inventory-return blockers.
  - Commit: `e5f8522` (`feat(projects): enable verified inline status changes`).

- [x] **GES-03 — Migrate Requests without weakening transitions**
  - Adapt the existing request transition matrix to the shared editable component.
  - Preserve permission-specific destinations, requester-only completion, server validation, inventory side effects, and error rollback/refetch behavior.
  - Checks: status contracts (5/5), commercial toolbar contracts (4/4), and production build passed.
  - Evidence: the frontend destination list now mirrors the complete backend matrix, including draft submission and requester-only completion; rejection and inventory-receipt completion require confirmation.
  - Commit: `64743cf` (`feat(requests): reuse verified editable status flow`).

- [x] **GES-04 — Secure and migrate Purchase Order statuses**
  - Add backend-enforced status transitions and a focused status update contract without weakening existing role/permission rules.
  - Use the shared editable badge in global and project-scoped order tables; final states remain informational.
  - Confirm consequential cancellation/delivery transitions and preserve notifications.
  - Checks: backend transition tests (9/9), backend Nest build, frontend status contracts (6/6), and frontend production build passed; Vite reported only the existing large-chunk warning.
  - Evidence: the backend now permits only `pending → authorized|cancelled` and `authorized → delivered|cancelled`; delivered and cancelled are final. Both order tables derive the same options from permissions, confirm cancellation/delivery, keep the previous value on server rejection, and retain notification side effects.
  - Commits: backend `f073f40` (`feat(purchases): enforce purchase order status transitions`); frontend `ad57f59` (`feat(purchases): standardize editable order statuses`).

- [x] **GES-05 — Reconcile and migrate Quotation statuses safely**
  - Align frontend presentation values with the actual backend/Prisma enum without changing stored data.
  - Apply shared badges while preserving the current workflow; do not invent a stricter transition graph where none is defined.
  - Record backend transition-policy hardening as pending if current evidence remains insufficient.
  - Checks: quotation contracts (5/5), shared status contracts (7/7), and frontend production build passed; Vite reported only the existing large-chunk warning.
  - Evidence: frontend types and selectors now use the backend values `draft`, `sent`, `approved`, and `accepted`; list and detail views use shared badges. The existing unrestricted status workflow remains permission-gated by `quotations.manage` because no authoritative transition matrix or side effects exist in backend code.
  - Pending: define a backend quotation transition policy before restricting destinations or declaring final states.
  - Commit: `3edc7a3` (`feat(quotations): align and standardize status badges`).

- [x] **GES-06 — Standardize verified operational status surfaces**
  - Apply shared informational badges to Emergencies, Work Clothing dispatches/returns/deliveries, monthly evaluation periods/workers, and purchase-order dashboard summaries.
  - Preserve specialized action buttons, confirmation dialogs, permissions, and side effects rather than replacing them with unsafe generic dropdowns.
  - Checks: shared status contracts (8/8), work-clothing regression contracts (7/7), dashboard skeleton contracts (4/4), and frontend production build passed; Vite reported only the existing large-chunk warning.
  - Evidence: all listed operational surfaces now use the shared informational badge. Work-clothing receive/return/annul actions and monthly evaluation open/close actions, permission checks, and close confirmation remain unchanged.
  - Commit: `9a3438a` (`feat(ui): standardize operational status badges`).

- [x] **GES-07 — Complete the module audit and document intentional exclusions**
  - Confirm which inventory, SSOMA, payroll, and directory views have no mutable business status.
  - Record visual-only, unchanged, and pending workflows without introducing artificial controls.
  - Checks: shared status contracts (9/9), dashboard skeleton contracts (4/4), STAFF payroll contracts (8/8), SSOMA contracts (35/35), `git diff --check`, and frontend production build passed; Vite reported only the existing large-chunk warning.
  - Evidence: document expirations, dashboard project/order summaries, Gantt tasks, clothing histories, SSOMA talks, STAFF remuneration configuration, and worker clothing history now use shared informational badges. Document expiration state remains derived, Gantt task state remains visual-only, and specialized actions remain unchanged.
  - Intentional exclusions: inventory movements/catalogs, base SSOMA/resource directories, general payroll lists, and directories without a mutable business status receive no artificial status control.
  - Pending: define authoritative backend transition matrices before enabling direct table editing for Gantt tasks or restricting the existing quotation workflow.
  - Commit: `9c8d481` (`feat(ui): standardize remaining status surfaces`).

- [x] **GES-08 — Run integration and regression validation**
  - Verify semantic colors, valid/invalid transitions, final states, rollback/error handling, filters after updates, accessibility, TypeScript, builds, lint, and focused frontend/backend tests.
  - Record commits, checks, limitations, and the final transition matrix.
  - Checks: frontend status badges (9/9), dashboard skeletons (4/4), STAFF payroll (8/8), SSOMA (35/35), SSOMA work clothing (7/7), inventory/SSOMA (5/5), and commercial toolbar/filter contracts (4/4) all passed; frontend lint passed with zero errors and eight warnings; frontend production build passed. Backend purchase-order transition tests (9/9) and Nest build passed.
  - Final transition matrix: Projects expose only `active ↔ inactive` from the table and keep `completed` informational; Requests retain the complete server-backed permission matrix; Purchase Orders permit only `pending → authorized|cancelled` and `authorized → delivered|cancelled`, with `delivered` and `cancelled` final.
  - Limitations: quotation and Gantt-task transition policies remain undefined and therefore were not hardened or newly exposed as generic editable controls. Lint retains eight non-blocking pre-existing/export-structure warnings, and Vite retains the existing large-chunk warning.
  - Verification did not add visible Git changes in either repository; unrelated local changes remain preserved.
  - Commit: `bc704a3` (`docs(odd): close global status standardization`).

## Progress

- Current task: complete.
- Running authored line count: 2,197.
- Next step: await explicit authorization before any push, deployment, or production action.
