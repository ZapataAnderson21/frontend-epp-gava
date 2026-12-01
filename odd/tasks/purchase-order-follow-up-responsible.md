# Purchase Order Follow-up Responsible

## Objective

Replace Morayma Lloja Fernandez with Angi Gonzales Cotrina as the Purchase Order “Seguimiento y Control” responsible in the application, generated PDF, and persisted defaults.

## Scope

- Update the shared purchase-order signatures table shown in create, edit, and detail views.
- Update the generated Purchase Order PDF signature block.
- Update the Prisma default for future orders and provide an idempotent migration for existing rows that still contain the previous exact name.
- Do not change authorization or preparation responsibilities.

## Constraints

- Work directly on the existing local `main` checkouts.
- Do not push, deploy, connect to production, or apply the database migration.
- Preserve unrelated local changes and generated Prisma files.
- Update only rows whose `logisticsManager` exactly matches the previous responsible name.

## Delivery

- Route: direct inline under the exact-model-unavailable path because the configured `odd-worker` model `gpt-6.1-luna` is unavailable in this runtime.
- Strategy: `exception-ok`; the requested workflow prohibits additional branches.
- Forecast: approximately 60 authored changed lines across frontend, backend, tests, migration, and this tracker.

## Tasks

- [x] **POR-01 — Add regression contracts**
  - Assert the application and PDF use Angi Gonzales Cotrina for “Seguimiento y Control”.
  - Assert the previous name is absent from active presentation sources.
  - Assert the schema and migration preserve the same responsibility.
  - Evidence: RED observed in the frontend because the signature table still contained Morayma; backend RED compiled and failed 3/3 for the PDF name, Prisma default, and missing migration.

- [x] **POR-02 — Update system, PDF, and persistence**
  - Change the frontend signature table.
  - Change the backend PDF signature block.
  - Change the Prisma default and add the bounded existing-row migration.
  - Evidence: the application and PDF now show Angi twice—Elaboración and Seguimiento y Control—while the migration changes only records whose `logisticsManager` exactly matches the previous name.
  - Backend commit: `16a5eb0` (`fix(purchases): update follow-up responsible`).
  - Frontend commit: `e506601` (`fix(purchases): update follow-up responsible`).

- [x] **POR-03 — Validate and close**
  - Run focused frontend/backend tests and both builds.
  - Verify no generated or unrelated files were modified.
  - Checks: frontend focused contract (1/1), production build, and lint passed with zero errors and eight existing warnings; backend focused contract (3/3), Prisma validation, and Nest build passed.
  - Limitations: the migration is committed but was not applied to any local or remote database. The broader Phase 3 frontend script retains an unrelated pre-existing assertion tied to a local variable name, so closure uses the focused contract.
  - Verification preserved the pre-existing Dashboard and generated Prisma working-tree changes.

## Progress

- Current task: complete.
- Next step: apply the migration only through the authorized deployment process.
