# SSOMA Edit Project

## Objective
Allow editing the project assigned to an SSOMA talk while preserving existing draft-only editing and creation behavior.

## Problem and why
The frontend excludes `projectId` from edit payloads and the backend PATCH DTO excludes it, preventing project reassignment on draft talks.

## Scope and constraints
- Backend: `src/ssoma/dto/ssoma-talk.dto.ts`, `src/ssoma/ssoma.service.ts`, `src/ssoma/ssoma-api.spec.ts`, `test/ssoma.e2e-spec.ts`.
- Frontend: `src/modules/SSOMA/SsomaTalkForm.tsx`, `src/modules/SSOMA/ssomaTypes.ts`, `src/modules/SSOMA/ssomaApi.ts`, `src/modules/SSOMA/ssomaRules.ts`, `scripts/test-ssoma.cjs`.
- Do not modify Prisma schema/migrations, generated Prisma files, `.codegraph`, `.env`, or unrelated paths.
- Preserve draft-only restriction, transaction/date/attendance/exclusivity/audit semantics, creation behavior, and per-talk project assignment.

## Route and delivery
- Route: delegated (preparation + multi-file writer triggers).
- Delivery strategy: single-pr for this repository.
- Forecast: fewer than 400 authored changed lines.

## Tasks
- [ ] BE-1: Add test-first coverage for project reassignment through draft update and audit data.
- [ ] BE-2: Permit validated positive integer projectId in update DTO and safely persist within existing draft transaction.
- [x] BE-3: Run focused verification and commit the coherent backend work unit.
- [x] FE-1: Add test-first coverage for enabled edit selector and PATCH payload. RED: existing source conditionally hid the project selector in edit mode, so the regression assertion failed.
- [x] FE-2: Send projectId on edit while preserving create and draft-only behavior. The shared selector now appears in both modes; the edit payload retains projectId, while non-draft hydration rejection is unchanged.
- [x] FE-3: Run focused verification and commit the coherent frontend work unit.

## Acceptance criteria
- Draft updates can reassign a talk to a valid project and audit changed fields include projectId.
- Invalid project IDs are rejected safely; non-draft talks remain uneditable.
- Edit form displays an enabled project selector initialized from the talk; PATCH contains projectId.
- Creation behavior remains unchanged.

## Checks
- Backend: `npx jest src/ssoma/ssoma-api.spec.ts --runInBand`; Prisma validate only if needed with process-local dummy URL; `npx nest build`; `git diff --check 20ce68ab75307236156517e4a5128992d655cc47..HEAD`.
- Frontend: `npm run test:ssoma`; `npm run build`; targeted ESLint for changed handwritten TS/TSX; `git diff --check c9768b3c33b2083a5dfddad6c5975e8bbd4d2a70..HEAD`.

## Progress and evidence
- Correction reopened after independent review: fix nullable `projectId` acceptance on PATCH without making the field required, add explicit null/omitted/positive validation cases, and preserve only the currently assigned inactive frontend project as an edit fallback. Correction evidence and commits will be appended after checks.
- [x] Correction: retain the talk's own project summary as a fallback only when absent from the active-project catalog; other inactive projects remain unavailable.
- Correction RED: `npm run test:ssoma` failed because `mergeTalkProjectOptions` did not yet exist.
- Correction GREEN: `npm run test:ssoma` passed (35 tests); regression verifies current inactive fallback, no fallback with no current project, and no duplicate when current is active.
- Correction checks: targeted ESLint for `SsomaTalkForm.tsx`, `ssomaRules.ts`, and `ssomaTypes.ts` passed; `npx tsc -b` passed; exact-range `git diff --check c9768b3c33b2083a5dfddad6c5975e8bbd4d2a70..HEAD` passed.
- Correction commit: `7d66ee5` (`fix(ssoma): preserve inactive current project`).
- Initial source evidence: update DTO currently omits `projectId`; form edit path filters it out; draft update already runs transactionally and records `Object.keys(dto)` in audit changed fields.
- Baseline git state preserved: backend has pre-existing generated Prisma modifications and untracked `.codegraph`; frontend has untracked `.codegraph`.
- RED: `npm run test:ssoma` failed at the new edit-selector assertion before the form change as expected.
- GREEN: `npm run test:ssoma` passed (34 tests).
- Verification: `npm run build` passed (Vite reports its existing >500 kB chunk warning); targeted `npx eslint src/modules/SSOMA/SsomaTalkForm.tsx src/modules/SSOMA/ssomaTypes.ts` passed. `git diff --check` whole-worktree may report baseline generated backend content only; scoped changed paths should pass.
- Runtime harness: N/A (the repository's deterministic SSOMA test runner is the relevant form contract check).
- Rollback boundary: project selector/payload/type contract in `src/modules/SSOMA/SsomaTalkForm.tsx` and `src/modules/SSOMA/ssomaTypes.ts`, with regression in `scripts/test-ssoma.cjs`.
- Commit evidence: backend work-unit `ca6a0ab` (`fix(ssoma): allow draft project reassignment`); frontend work-unit `0cea2d7` (`fix(ssoma): allow draft project reassignment`).
