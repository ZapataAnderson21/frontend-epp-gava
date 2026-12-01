# Dashboard Loading Skeletons

## Objective

Make every Dashboard tab keep the shared page shell stable and show a content-shaped skeleton only for the data region currently being requested.

## Problem and why

- Elementos de Protección and Cumpleaños replace the whole Dashboard with a generic table skeleton, causing a large visual jump and hiding the tabs and period controls.
- Órdenes de Compra and Vencimientos also use the generic table skeleton even though their real layouts include filters, summary cards, charts, and tables.
- Vencimientos fetches categories separately from dashboard data, but both loading regions are currently represented as one generic replacement.

## Scope

- Keep the Dashboard title, tabs, month, and year controls mounted during tab data requests.
- Add layout-specific skeletons for protection inventory, purchase orders, birthdays, and document expirations.
- Keep previously loaded data visible during filter or period refetches; skeletons represent initial data absence only.
- Represent the independent Vencimientos category request only in its filter control.

## Constraints

- Do not change endpoints, permissions, business rules, filters, or displayed data.
- Do not add a component library or alter the General tab.
- Work directly on local `main`; do not push or deploy.
- Preserve responsive layouts and avoid page-wide loading replacements.

## Route

- Direct execution under the exact-model-unavailable path because the configured `odd-worker` model `gpt-6.1-luna` is unavailable.
- Forecast: approximately 250–400 authored changed lines.

## Tasks

- [x] **DLS-01 — Capture the section-loading contract**
  - Add a focused failing contract asserting that Dashboard never returns a page-wide table skeleton and every affected tab uses its matching skeleton.
  - Check: observe RED before implementation.
  - Evidence: `npm run test:dashboard-skeletons` failed 4/4 because the page-wide table skeletons remain and the layout-specific skeleton compositions do not exist.

- [ ] **DLS-02 — Implement content-shaped scoped skeletons**
  - Add reusable Dashboard skeleton primitives and compositions.
  - Apply them to protection inventory, purchase orders, birthdays, and expirations without hiding the shared shell.
  - Keep stale loaded content mounted during subsequent requests.

- [ ] **DLS-03 — Verify layout and regressions**
  - Run the focused contract, TypeScript/Vite build, lint, and relevant Dashboard checks.
  - Confirm responsive grids mirror the loaded layouts and no unrelated screen uses the new skeletons.

## Acceptance criteria

- Changing to any affected tab never replaces the Dashboard header, tabs, or period selectors.
- Each initial loading state mirrors the real section hierarchy rather than a generic table.
- Purchase orders and expirations include filter and card skeleton regions.
- Birthdays includes its heading/summary and table structure.
- Refetches preserve already loaded content instead of flashing a full skeleton.

## Progress

- Current task: DLS-02.
- Next step: implement the shared compositions and scope loading to each active tab.
