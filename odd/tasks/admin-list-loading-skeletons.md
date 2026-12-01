# Administrative list loading skeletons

## Objective

Keep administrative page headers, search inputs, and filters mounted while only the data-dependent list content shows a loading skeleton. Make each table skeleton reflect the real table column structure.

## Problem

Several list components return `LoadingSkeletonTable` before rendering `ListToolbar`, so search and filters disappear even though the controls themselves do not depend on the list response. The shared skeleton is also hard-coded to three columns, which does not match tables such as Purchase Orders.

## Why

Stable controls prevent layout jumps, preserve context, and accurately communicate which content is still loading.

## Scope

- Purchase Orders
- Suppliers
- PO Resources
- Quotations
- Clients
- Inventory
- Shared table loading skeleton and focused contract tests

## Constraints

- Work directly on the existing `main` checkout; do not create branches, worktrees, or clones.
- Do not push or deploy without explicit user authorization.
- Preserve current business logic, routes, permissions, filters, and empty states.
- Reuse shared loading and list components.

## Delivery

- Strategy: `ask-on-risk`
- Forecast: approximately 220 authored changed lines, below the 400-line chaining threshold.
- Implementation route: direct root execution because the configured `odd-worker` and `odd-explorer` model `gpt-6.1-luna` is unavailable in this runtime; no substitute model is permitted.

## Tasks

- [x] **ALS-01 — Define the loading contract and reusable skeleton shape**
  - Add a deterministic contract test that requires toolbars/search to render before list loading branches.
  - Make `LoadingSkeletonTable` configurable by column count/shape and row count.
  - Acceptance: the focused test fails before implementation and validates per-view skeleton column counts.
  - Checks: `npm run test:list-loading-skeletons`.
  - Evidence: focused contract observed RED (4/4 failures), then GREEN (5/5) after implementation; shared skeleton accepts column and row counts.

- [x] **ALS-02 — Scope loading to data content in the six administrative views**
  - Keep `PageHeader`, `ListToolbar`, `SearchInput`, and applicable filters mounted.
  - Render the skeleton only where the table/content would appear.
  - Preserve errors, empty states, pagination, filters, and actions.
  - Acceptance: Purchase Orders uses a seven-column skeleton; Suppliers uses six; Resources uses five; Quotations uses seven; Clients uses six; Inventory keeps controls visible during initial loading.
  - Checks: focused contract plus existing list-toolbar and inventory tests.
  - Evidence: toolbars remain mounted; table skeleton columns are 7/6/5/7/6/6. Empty states for Suppliers, Resources, and Clients now render after their toolbars.

- [x] **ALS-03 — Validate and close the work unit**
  - Run focused tests, affected existing contracts, TypeScript/Vite build, and lint.
  - Record any pre-existing warnings or environmental limitations.
  - Acceptance: no related test, TypeScript, build, or lint errors.
  - Checks: `npm run test:list-loading-skeletons`, `npm run test:commercial-list-toolbars`, `npm run test:inventory-ssoma`, `npm run build`, `npm run lint`.
  - Evidence: independent verifier PASS — focused tests 5/5, commercial toolbar tests 4/4, inventory tests 5/5, build exit 0, lint 0 errors/8 existing warnings, `git diff --check` exit 0.

## Progress

- Exploration confirmed early loading and empty-state returns preceded affected toolbars.
- CodeGraph index was current (325 files, 5,860 nodes, 12,659 edges).
- Implementation and validation are complete.
- Work-unit commit: `80c1a97` (`fix(lists): scope loading skeletons to data`).
- RDD: disabled globally; native assessment classified the range as medium and `under_budget`, so no review transaction was started.
