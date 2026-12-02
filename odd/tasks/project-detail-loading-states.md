# Project detail loading states

## Objective

Standardize initial and updating states across every project-detail tab so placeholders match the real content while persistent shell controls remain visible.

## Scope

- Shared project-detail skeleton primitives.
- Summary, purchase orders, petty cash, payroll/attendance, Gantt, requirements, incomes, emergencies, and project inventory.
- Server-backed purchase-order search, filters, and pagination constrained to the current project.
- Focused regression contracts and affected build/lint checks.

## Constraints

- Work directly on the existing local \`main\` checkouts.
- Do not create branches, worktrees, clones, pushes, or deployments.
- Preserve business logic, permissions, calculations, actions, and historical data.
- Preserve the pre-existing uncommitted cursor-style change in \`NavbarItemProject.tsx\`.
- Keep previous data visible during filter and pagination refreshes; show skeletons only for initial data acquisition.
- Respect reduced-motion preferences.

## Delivery

- Strategy: \`exception-ok\`, matching the user's direct-main/no-worktree constraint.
- Forecast: approximately 650 authored changed lines across frontend and backend.
- Implementation route: direct root execution because the runtime instruction forbids spawning subagents unless the user explicitly requests delegation.

## Tasks

- [x] **PDL-01 — Add reusable loading primitives**
  - Add accessible text, metric-card, section-table, project-summary, payroll, and Gantt skeletons.
  - Acceptance: placeholders use neutral colors, \`motion-safe:animate-pulse\`, and mirror actual layouts.
  - Evidence: `ProjectDetailSkeletons.tsx` adds scoped text, metric, table, summary, inventory, payroll, and Gantt skeletons with accessible busy labels and reduced-motion-safe animation.

- [x] **PDL-02 — Standardize the project summary**
  - Replace field-level spinners in project information, economic totals, records, progress, and timeline.
  - Acceptance: titles and field labels remain visible while only data values are placeholders.
  - Evidence: project information, economic totals, record counters, progress, and timeline now keep labels/containers visible and skeletonize only unresolved values or content.

- [x] **PDL-03 — Upgrade project purchase orders**
  - Reuse the global search/filter pattern without a project filter.
  - Add server-backed search, supplier, status, and type filters plus pagination.
  - Keep prior rows visible during refresh and use a real-column skeleton only on initial load.
  - Evidence: project-scoped server pagination combines debounced code/supplier search with supplier, status, type, and currency filters; toolbar and summary remain visible during initial and subsequent loads.

- [x] **PDL-04 — Match operational tab layouts**
  - Replace petty-cash KPI spinners, the payroll gray block, and the generic Gantt table skeleton.
  - Acceptance: cards, records, timeline, activities, and bars match their loaded structures.
  - Evidence: petty-cash KPI cards, payroll metrics/records, and Gantt statistics/timeline now use layout-specific skeletons.

- [x] **PDL-05 — Audit remaining project tabs**
  - Keep controls visible in requirements, incomes, emergencies, and inventory.
  - Use correctly shaped initial table skeletons and preserve prior data during updates.
  - Evidence: requirements, emergencies, petty-cash records, and inventory distinguish initial loading from updates; previous rows and controls remain visible where data already exists. Incomes already delegated loading to the shared table and required no source change.

- [x] **PDL-06 — Validate and close**
  - Run focused contracts, related tests, build, lint, backend tests/build, and diff checks.
  - Evidence: `test:project-detail-loading` 5/5, `test:project-navigation-shell` 3/3, `test:animated-tabs` 3/3, `test:list-toolbars` 2/2, targeted ESLint clean, production build successful, and `git diff --check` clean.

## Progress

- CodeGraph exploration confirmed that \`useFetch\` already aborts stale requests and preserves prior data while loading.
- Existing early loading returns in several tabs discard controls or previous content and must be narrowed to initial loading only.
- The backend already exposes a project-scoped paginated purchase-order endpoint, but its DTO currently supports only search and status.
- Focused regression contracts were observed failing before implementation and now pass.
- The production build succeeds; Vite only reports the pre-existing large-chunk advisory.
- RDD: disabled/unmanaged for this work.
- Work-unit commit: `e8b9e33` (`feat(projects): standardize detail loading states`).
- Authored change exceeded the initial forecast because the existing project summary and Gantt layouts required structural, content-shaped placeholders; the `exception-ok` strategy was retained rather than splitting an atomic UI behavior.
- Pre-existing unrelated edits in `PurchaseOrders.tsx`, `NavbarItemProject.tsx`, and `UnitValuesModal.tsx` remain unstaged and untouched by this work unit.
- Next step: optional manual slow-network visual review before any future push or deployment.
