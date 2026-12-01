# Global animated tab navigation

## Objective

Reuse the Dashboard animated bottom indicator in every requested tab navigation while replacing the Users active/inactive tabs with a status filter that better represents a two-state list criterion.

## Problem

The Dashboard uses a moving underline, while project navigation, Inventory, SSOMA Resources, Work Clothing, and Document Expirations use unrelated active styles such as filled pills, static borders, or highlighted backgrounds. Users presents two list states as page sections even though they are only a data filter.

## Why

A shared navigation primitive reduces visual inconsistency, preserves route and permission behavior, and makes tabs distinguishable from list filters.

## Scope

- Shared animated tab primitives.
- Dashboard tabs.
- Project route navigation.
- Inventory and SSOMA Resources catalog tabs.
- Work Clothing tabs.
- Document Expirations tabs.
- Users active/inactive status filter.
- Focused regression contracts and affected existing checks.

## Constraints

- Work directly on the existing local `main` checkout.
- Do not create branches, worktrees, or clones.
- Do not push or deploy without explicit authorization.
- Preserve permissions, routes, data fetching, actions, and tab content.
- Keep tabs keyboard accessible and responsive.

## Delivery

- Strategy: `exception-ok`, because the user explicitly requires direct work on the existing `main` checkout and forbids additional branches/worktrees.
- Forecast: approximately 320 authored changed lines, below the 400-line chaining threshold.
- Actual implementation work unit: 639 authored changed lines (`933f909`); the increase came from replacing duplicated tab markup across every audited tab navigation rather than only the named examples.
- Implementation route: direct root execution because the configured `odd-worker` and `odd-explorer` model `gpt-6.1-luna` is unavailable in this runtime; no substitute model is permitted.

## Tasks

- [x] **GAT-01 — Create the shared animated tab primitive**
  - Extract the Dashboard underline animation into reusable, accessible components.
  - Acceptance: tab groups expose tab semantics, focus styles, responsive overflow, and a spring-driven shared indicator.
  - Checks: focused animated-tab contract.
  - Evidence: `933f909`; `test:animated-tabs` verifies tab semantics, focus, responsive overflow, and the shared Motion spring indicator.

- [x] **GAT-02 — Migrate requested tab navigations**
  - Migrate Dashboard, project routes, Inventory, SSOMA Resources, Work Clothing, and Document Expirations.
  - Preserve permission filtering and route/state transitions.
  - Acceptance: every requested tab group uses the same active underline animation without filled active pills.
  - Checks: focused contract plus affected Dashboard, inventory, SSOMA, and Work Clothing contracts.
  - Evidence: `933f909`; migrated Dashboard, project navigation and inventory, Inventory/SSOMA catalogs, legacy catalog, Work Clothing, Document Expirations, weekly payroll, and the purchase-order renumber modal.

- [x] **GAT-03 — Replace Users tabs with a status filter**
  - Move active/inactive selection into the users list toolbar as an `Estado` filter.
  - Preserve the existing server query semantics and active/inactive column behavior.
  - Acceptance: Users has no tab navigation and the filter combines with search and reset behavior.
  - Checks: focused contract plus core list-toolbar contract.
  - Evidence: `933f909`; the toolbar now sends the same `includeInactive` query derived from the `Estado` filter and keeps search/reset behavior.

- [x] **GAT-04 — Validate and close the work unit**
  - Run focused tests, affected existing contracts, build, lint, and diff checks.
  - Acceptance: no related test, TypeScript, build, or lint errors.
  - Evidence: `test:animated-tabs` 3/3, `test:inventory-ssoma` 5/5, `test:ssoma-work-clothing` 7/7, `test:dashboard-skeletons` 4/4, `test:core-list-toolbars` 5/5, `test:staff-payroll` 8/8, production build passed, lint passed with 8 pre-existing warnings and 0 errors, and `git diff --check` passed.

## Progress

- CodeGraph confirmed Dashboard already owned the desired Motion indicator.
- A RED contract first captured the missing shared primitive and the Users tab/filter mismatch.
- The audit found four additional real tab navigations beyond the examples; they now use the same component as well.
- Users now treats active/inactive as a list criterion rather than page navigation.
- Implementation commit: `933f909` (`feat(navigation): standardize animated tabs`).
- Receipt-driven review: disabled globally; delivery remains unmanaged and no push or deployment was performed.
