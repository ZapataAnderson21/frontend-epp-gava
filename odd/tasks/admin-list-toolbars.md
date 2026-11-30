# Administrative List Toolbars

## Objective

Standardize administrative list headers, search inputs, filters, and primary creation actions across SIR GAVA without changing business rules, permissions, routes, table actions, or responsive table behavior.

## Problem and why

- List pages currently mix filters and creation actions inside `HeaderPanel`, use inconsistent control heights, and duplicate search markup.
- Several server-paginated lists already support global search, but their visual structure and labels differ.
- Complex operational lists need selective treatment rather than artificial filters.

## Scope

- Audit every administrative list/table view and record whether it needs a change or is already suitable.
- Add reusable `PageHeader`, `ListToolbar`, and `SearchInput` primitives using Tailwind and Lucide only.
- Apply the pattern selectively to projects, people/directories, commercial flows, inventory/SSOMA, payrolls, and other useful administrative lists.
- Preserve icon-only ghost row actions, permissions, routes, modals, forms, and existing table responsiveness.
- Coordinate narrowly scoped backend search/filter support only where server pagination would otherwise search a single loaded page.

## Constraints

- No automatic deployment or push to `main`.
- Work directly in the existing checkout on local `main`; do not create branches, worktrees, or clones.
- Do not add a component library or unrelated refactors.
- Keep search case-insensitive, debounce server queries by approximately 300 ms, reset pagination on criteria changes, and show clear controls only when criteria are active.
- Do not add search or filters to views where the dataset or workflow does not benefit.

## Audit findings

- Needs shared-primitive migration: projects, clients, suppliers, users, workers, resources, quotations, requests, global purchase orders, and several project-scoped lists.
- Needs selective alignment: elements/inventory catalogs, SSOMA talks, work clothing, document expirations, weekly payrolls, STAFF payrolls/people, and monthly evaluations.
- Already has reusable foundations: `useDebouncedValue` defaults to 300 ms; `usePaginatedFetch` resets page 1 when query parameters change; `Table` supports server pagination; `AddButton` already uses Lucide `Plus` and `#0047A3`.
- Should remain structurally specialized unless a concrete toolbar benefit is found: detail pages, editors, dashboards, modal-only pickers, and operational grids.

## Delivery

- Strategy: direct local `main`, explicitly selected by the user; no branching or chained-delivery proposals.
- Forecast: approximately 1,500–2,500 authored changed lines, generated files excluded.
- Route: direct inline because the configured `odd-worker` model `gpt-6.1-luna` is unavailable in this runtime; all scope, verification, and review constraints remain active.

## Tasks

- [x] **ALT-01 — Establish shared list primitives and contract coverage**
  - Add `PageHeader`, `ListToolbar`, and `SearchInput` with 40 px controls, 12 px gaps, responsive wrapping, clear affordance, accessible labels, Lucide icons, and current visual identity.
  - Add focused source/contract tests appropriate to the existing frontend harness.
  - Checks: `npm run test:list-toolbars` (2/2 passed); `npm run build` (passed; existing large-chunk warning only).
  - Evidence: observed RED before implementation because the shared component files did not exist; GREEN after adding the three primitives and barrel export.
  - Commit: `41f4b3c` (`feat(ui): add reusable administrative list toolbars`).

- [x] **ALT-02 — Standardize core directories**
  - Apply the shared pattern to projects, clients, suppliers, users, workers, resources, and useful inventory/catalog lists.
  - Use specific creation labels and preserve current permissions/actions.
  - Checks: `npm run test:core-list-toolbars` (4/4 passed); `npm run build` (passed; existing large-chunk warning only); `npm run lint` (0 errors, 14 pre-existing warnings).
  - Evidence: migrated projects, clients, suppliers, users, workers, resources, and inventory catalogs; project search now reaches the already-supported case-insensitive paginated query.
  - Rationale: kept the directory/catalog migration in one coherent work unit despite 543 changed lines because the shared pattern and validation are identical across these tightly related list surfaces.
  - Backend follow-up: the existing project `type` filter is sent by the frontend but not yet applied by the paginated backend endpoint; tracked for ALT-BE-02.
  - Commit: `47b4fc5` (`feat(ui): standardize core directory list toolbars`).

- [x] **ALT-03 — Standardize purchasing and request flows**
  - Apply the pattern to quotations, global/project purchase orders, requirements, and useful project financial lists.
  - Preserve all existing status/type/project filters and combinations.
  - Checks: `npm run test:commercial-list-toolbars` (4/4 passed); `npm run build` (passed; existing large-chunk warning only); `npm run lint` (0 errors, 14 pre-existing warnings).
  - Evidence: standardized global and project-scoped quotations, purchase orders, requirements, project incomes, and petty cash; server-backed searches use the existing 300–350 ms debounce and combined criteria remain in paginated requests.
  - Rationale: kept the 598-line commercial migration cohesive because each changed surface shares the same search/filter/action contract and affected tests validate them together.
  - Commit: `ded4978` (`feat(ui): standardize commercial list toolbars`).

- [x] **ALT-04 — Standardize SSOMA and payroll list surfaces selectively**
  - Align SSOMA talks, work clothing, document expirations, weekly payrolls, STAFF periods/people, monthly evaluations, and other clearly useful administrative lists.
  - Leave complex editors and operational grids unchanged unless they expose a true list toolbar.
  - Checks: `npm run test:operations-list-toolbars` (3/3 passed); `npm run test:list-toolbars` (2/2 passed); `npm run build` (passed; existing large-chunk warning only); `npm run lint` (0 errors, 14 pre-existing warnings).
  - Evidence: standardized SSOMA talks, document expirations, weekly payroll periods, STAFF periods/people, work-clothing page header, and monthly evaluation periods; kept the weekly payroll editor/grid and tab-specific work-clothing operational flows specialized.
  - Responsive readback: all migrated controls wrap through `ListToolbar`; checkbox/radio inputs are explicitly excluded from the 40 px text-control height rule.
  - Commit: `bebbb48` (`feat(ui): standardize operational list toolbars`).

- [x] **ALT-05 — Complete global audit and regression verification**
  - Record modified, unchanged, and intentionally excluded views.
  - Verify combined search/filter behavior, pagination reset, creation actions, TypeScript, production build, and affected focused suites.
  - Audit matrix — modified: projects, clients, suppliers, users, workers, resources, inventory catalogs, quotations, global/project purchase orders, global/project requirements, project incomes, petty cash, SSOMA talks, document expirations, emergencies, weekly payroll periods, STAFF periods/people, monthly evaluation periods, and the work-clothing page header.
  - Audit matrix — intentionally unchanged: detail/create/edit pages, dashboards, modal-only search pickers, the general weekly payroll editor/grid, project payroll operational grids, work-clothing tab workflows, the project detail shell, and the unused legacy nested purchase-order wrapper.
  - Checks: all four toolbar contract suites passed; table-actions, inventory/SSOMA, SSOMA, STAFF payroll, and work-clothing suites passed; `npm run build` passed with the existing large-chunk warning; `npm run lint` passed with 0 errors and 14 pre-existing warnings.
  - Evidence: Emergencies now uses the shared header and toolbar, supports combined case-insensitive search/status filtering, keeps project-aware creation routing, and preserves row actions.
  - Commit: `c2396bc` (`feat(ui): complete administrative toolbar audit`).

- [x] **ALT-06 — Separate page actions from list filters**
  - Open project selection in a modal after pressing “Nueva orden de compra”; remove the ambiguous project selector from the page header.
  - Remove the “Clientes” shortcut from Cotizaciones.
  - Move every remaining secondary action out of `ListToolbar` and into `PageHeader`, keeping primary creation actions visually dominant and secondary actions grouped before them.
  - Remove the `actions` API from `ListToolbar` and affected table components so filter rows cannot regress into mixed action/filter layouts.
  - Route: direct inline because the configured `odd-worker` model `gpt-6.1-luna` is unavailable in this runtime.
  - Checks: hierarchy contract (4/4), shared toolbar contract (2/2), core (4/4), commercial (4/4), operations (3/3), and inventory/SSOMA (5/5) passed; `npm run build` passed with the existing large-chunk warning; `npm run lint` passed with 0 errors and 14 pre-existing warnings; `git diff --check` passed.
  - Evidence: observed RED with four failing hierarchy assertions before implementation and GREEN after adding the project-selection modal, removing the Cotizaciones shortcut, relocating secondary actions, and removing the shared toolbar action slot.
  - Permissions: preserved existing export, finance, order-management, resource-export, and evaluation-management guards while relocating actions.
  - Commit: `40df351` (`feat(ui): separate page actions from list filters`).

## Progress

- Current task: complete; ALT-01 through ALT-06 are verified locally.
- Running authored line count: 2,492 lines after ALT-06 (1,864 + 628).
- Next step: optional manual UI review before any explicitly authorized push or deployment.
