# Global table and pagination standardization

## Objective

Unify administrative tables around the shared `Table` component and coordinate real server-side pagination for potentially large datasets without changing weekly payroll grids.

## Scope and constraints

- Work directly on the existing `main` checkout; do not push or deploy.
- Preserve all unrelated local changes.
- Do not modify weekly payroll design or behavior.
- Keep existing permissions, project/user scope, exports, calculations, and business rules.
- Delivery strategy: `exception-ok` because the user explicitly requires direct work on `main` and forbids additional branches/worktrees.
- Forecast: more than 400 authored lines across coordinated frontend/backend work units.

## Tasks

- [x] **TBL-FE-01 — Canonical table variants and states**
  - Add controlled `list`, `compact`, `editable-grid`, and `document` variants.
  - Standardize visual tokens, pagination controls, loading skeletons, empty and error states.
  - Preserve explicit server-side and justified client-side modes without double pagination.
  - Checks: focused structural tests, TypeScript build.
- [x] **TBL-FE-02 — Document expirations migration**
  - Consume backend pagination metadata and move the document list to the canonical table.
  - Preserve filters, archive behavior, actions, history, and permissions.
  - Checks: search/filter/page reset and empty/error/loading states.
- [x] **TBL-FE-03 — SSOMA talks and STAFF people migration**
  - Render both lists with the canonical table and shared pagination controls.
  - Preserve cancellation of stale requests and STAFF profile editing.
  - Checks: first/last page, page-size changes, combined filters.
- [x] **TBL-FE-04 — Safe compact-table migrations**
  - Migrate conventional Dashboard/admin, modal, and history tables where functionality is preserved.
  - Document specialized tables that remain intentionally raw.
  - Checks: focused structural coverage and no weekly-payroll changes.
- [x] **TBL-FE-05 — Existing Table consumer audit**
  - Verify all shared `Table` consumers use server pagination for potentially large datasets or record a bounded client-side justification.
  - Checks: no known double pagination and global 10/25/50/100 defaults.
- [x] **TBL-FE-06 — Frontend validation and closeout**
  - Run focused tests, lint/build, record failures and final exceptions.

## Progress and evidence

- Route: direct root execution because session policy forbids spawning agents unless explicitly requested.
- Current branch: `main`; existing unrelated modifications were kept outside this work unit.
- Canonical table: controlled `list`, `compact`, `editable-grid`, and `document` variants; explicit `server`, `client`, and `none` pagination modes; shared loading, refreshing, empty, and error states.
- Priority migrations: document expirations, SSOMA talks, and STAFF people now use the shared table and pagination controls. SSOMA keeps its specialized mobile cards.
- Compact/manual exceptions: Dashboard tables were not touched because `src/modules/Dashboard/Dashboard.tsx` contains pre-existing local work. Weekly payroll, printable documents, editable matrices, bounded modal snapshots, and specialized mobile cards remain intentionally specialized.
- Consumer audit: potentially large migrated lists use server metadata without a second local slice; bounded in-memory tables retain client mode. Global defaults are 1/10 with 10/25/50/100 choices.
- Verification: `node scripts/test-global-table-pagination.cjs` passed 4/4; `npm run build` passed. Vite emitted the pre-existing advisory that the main bundle exceeds 500 kB; `git diff --check` passed.
- Work-unit commit: `feat(tables): unify priority administrative lists`.
