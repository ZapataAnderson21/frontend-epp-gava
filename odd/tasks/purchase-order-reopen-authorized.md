# Reopen authorized purchase orders

## Objective

Allow users with purchase-order authorization permission to move an authorized purchase order back to pending so it can be revised.

## Scope and constraints

- Work directly on the existing `main` checkout; do not push or deploy.
- Preserve unrelated local changes.
- Keep delivered and cancelled states final.
- Require confirmation before reopening an authorized order.
- Delivery strategy: `exception-ok` because the user requires direct work on `main`.

## Tasks

- [x] **PO-REOPEN-FE-01 — Expose the reverse transition**
  - Add Pending to the options for an authorized order when the user has `orders.authorize`.
  - Confirm the consequential reverse transition in both purchase-order tables.
  - Checks: focused status structural test and frontend build.

- [x] **PO-REOPEN-FE-02 — Validate and close**
  - Verify no unrelated local files are staged.
  - Record the work-unit commit.

## Progress and evidence

- Route: direct root execution because session policy forbids spawning agents unless explicitly requested.
- Current branch: `main`; five unrelated frontend modifications must remain unstaged.
- RED observed: the focused status test failed because the Authorized branch did not expose Pending and neither table confirmed reopening.
- GREEN observed: `node scripts/test-status-badges.cjs` passed 9/9.
- Build: `npm run build` passed; Vite retained its advisory for a bundle larger than 500 kB.
- Authorized orders now offer Pending only to users with `orders.authorize`; both list surfaces request confirmation before reopening.
- Work-unit commit: `feat(purchases): allow reopening authorized orders`.
