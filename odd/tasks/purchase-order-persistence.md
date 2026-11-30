# Purchase Order Persistence

## Objective

Save all valid purchase-order form changes before changing the order status to authorized.

## Problem and why

- The edit form has one path that saves header/items and another path that only patches `status`.
- Clicking **Authorize** therefore discards unsaved form changes when the page navigates away.

## Scope

- Reuse one save routine from both the Save and Authorize actions.
- Authorization must run only after the complete form save succeeds.

## Constraints

- Preserve validation, draft conflict protection, item synchronization, and existing navigation.
- Do not change backend authorization rules in this repository.
- Work locally only; no push, PR, merge, deployment, or remote operations.

## Delivery

- Strategy: `ask-on-risk`.
- Forecast: fewer than 150 authored changed lines, generated files excluded.
- Route: direct inline because the configured `odd-worker` model `gpt-6.1-luna` is unavailable in this runtime; all normal scope and verification requirements remain active.

## Tasks

- [x] **PO-FE-1 — Save form data before authorization**
  - Acceptance: Authorize validates once, saves header and item changes, then sets `status` to `authorized`; a save failure prevents authorization.
  - Checks: frontend TypeScript/Vite build and source-level structural verification of call ordering.
  - Evidence: `npm run build` exited 0; CodeGraph readback confirms `saveAndAuthorize` awaits the complete `updatePurchaseOrder` routine before patching `status: "authorized"`; draft conflict/invalid states still block both paths.
  - Test-first exception: this frontend has no component test runner or existing purchase-order edit tests; a synthetic source-shape test would not prove user behavior, so verification used the production build plus structural readback.
  - RDD: disabled globally; delivery is unmanaged under ordinary repository policy.

## Progress

- Current task: complete.
- Running authored line count: approximately 280, including moved code and this tracker.
- Work-unit commit: `09382a2` (`fix(purchase-orders): save changes before authorization`).
- Next step: record the work-unit commit identity.
