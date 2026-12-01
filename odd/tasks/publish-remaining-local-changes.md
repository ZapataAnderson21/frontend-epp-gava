# Publish Remaining Local Changes

## Objective

Publish every remaining intended local change in the frontend and backend without sending an incompatible generated Prisma client to `main`.

## Scope

- Commit and publish the pending Dashboard tab-indicator update.
- Regenerate the six tracked Prisma client files from the current authoritative schema.
- Validate both repositories before pushing `main`.

## Constraints

- Use the existing local `main` checkouts and authenticated `origin` session.
- Do not force push.
- Do not apply database migrations or deploy manually.
- Replace only generated Prisma artifacts; preserve authoritative schema and feature commits.

## Delivery

- Route: direct inline under the exact-model-unavailable path because the configured `odd-worker` model `gpt-6.1-luna` is unavailable.
- Strategy: direct `main`, explicitly authorized by the user.

## Tasks

- [x] **PRL-01 — Normalize generated Prisma artifacts**
  - Run Prisma generation from the current `prisma/schema.prisma`.
  - Confirm the generated schema contains current models and Angi Gonzales Cotrina.
  - Evidence: Prisma Client v7 generated successfully; stale differences collapsed from six files and 165k lines to four generated files with one-line metadata/schema updates. The generated schema contains current work-clothing/request-addition models and Angi as `logisticsManager`.

- [x] **PRL-02 — Validate remaining frontend and backend changes**
  - Run focused Dashboard contracts, lint, and frontend build.
  - Run purchase-order contracts, Prisma validation, and backend build.
  - Checks: Dashboard contracts (4/4), frontend lint (0 errors, 8 warnings), and frontend build passed. Backend purchase-order/PDF suites (20/20), Prisma validation, and Nest build passed.

- [x] **PRL-03 — Commit and publish both repositories**
  - Commit the Dashboard and regenerated Prisma artifacts.
  - Push both `main` branches without force and verify remote hashes.
  - Evidence: frontend source commit `1e430e0` and backend generated-client commit `92f6845` were pushed successfully to their respective `origin/main` branches without force.

## Progress

- Current task: complete.
- Next step: none; both working trees should be clean after this tracker closure is published.
