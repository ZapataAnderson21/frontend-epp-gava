# SSOMA PDF, Participant Selection, and Audit Timeline

## Objective

Expose activity metadata in the SSOMA form, provide payroll-style eligible batch participant selection, and render a safe, understandable vertical audit timeline.

## Scope and Constraints

- Branch: `feat/ssoma-pdf-multiselect-audit`.
- Base includes local signature-flow commit `174e35c`.
- Reuse existing SSOMA API and payroll selection patterns.
- Do not expose signatures, storage references, private/internal fields, or raw audit JSON.
- No push, PR, merge, deployment, backend edit, port change, or unrelated edit.
- Delivery strategy: `ask-on-risk`; forecast approximately 380 authored lines.

## Tasks

### FE-01 — Add activity inputs

- [x] Add the six activity choices to create/edit hydration and payloads.
- [x] Show Other text only for OTHER with a live 12-character counter.
- [x] Validate required/forbidden Other text consistently.
- [x] Add focused form/rules tests.
- Route: delegated direct; multi-file form/type/rule behavior.
- RED → GREEN: `npm run test:ssoma` failed on missing Other validation/options before implementation; then passed with 26 tests.

### FE-02 — Add payroll-style participant batch selection

- [x] Replace the worker list with the established responsive table pattern.
- [x] Select/deselect only eligible rows on the current filtered page.
- [x] Support indeterminate header state, selected count, clear/cancel, and accessible feedback.
- [x] Preserve availability, duplicate prevention, pagination, and server-confirmed batch addition.
- [x] Add focused tests.
- Route: delegated direct; component and test behavior.
- RED → GREEN: `npm run test:ssoma` failed on missing eligible-selection helpers/table before implementation; then passed with 28 tests.

### FE-03 — Render a safe vertical audit timeline

- [x] Map audit actions and states to understandable Spanish labels.
- [x] Format timestamps in America/Lima while preserving machine dateTime.
- [x] Show actor, state transition, reason, safe changed fields, and expandable complex details.
- [x] Distinguish event categories with icon/text cues and mobile-friendly chronology.
- [x] Add privacy and rendering tests.
- Route: delegated direct; component/rule/test behavior.
- RED → GREEN: audit contract test initially failed on raw event names, unlocalized state/time, and hidden changed fields; four mapping assertions passed after implementation with 30 SSOMA tests.
- Commit: `d181827` (`feat(ssoma): add localized audit timeline`).

### FE-04 — Validate and close

- [x] Run SSOMA and existing tests, TypeScript/build, targeted lint, and diff checks.
- [x] Commit each work unit conventionally and record evidence.

## Progress

- Worktree created from `174e35c`; original supplier checkout and prior worktrees remain untouched.
- Existing batch API already accepts worker ID arrays; selection state already resets on search/page/date changes.
- Payroll selection provides the page/filter select-all reference pattern.
- FE-01 commit: `e0b438d`; FE-02 commit: `90fba69`; FE-03 commit: `d181827`.
- Verification: `npm run test:ssoma` passed (30 tests); `npm run test:drafts` passed (13 tests); `npm run build` passed (TypeScript + Vite, with the existing large-chunk advisory); targeted ESLint passed; `git diff --check` passed.
- Dependency note: initial `test:drafts` invocation failed because `node_modules/typescript` was absent; `npm ci` restored locked dependencies without modifying package manifests, after which required checks passed.
- Follow-up correction commit: `96174ad` (`fix(ssoma): handle structured audit states`). Regression RED reproduced the `.toUpperCase is not a function` crash for JSON state objects; GREEN passed with **31/31** SSOMA tests. `npm run build`, targeted ESLint, and `git diff --check 174e35c..HEAD` passed; Vite retained its large-chunk advisory.
- Final coordinated contract match: backend and frontend activity/audit/participant contracts align. `npm run test:ssoma` passed (31 tests), `npm run test:drafts` passed (13 tests), `npm run build` passed, targeted ESLint passed, and `git diff --check` passed.
- Ignored local endpoint configuration remains `3001`/`5173`; no browser smoke test was run. No browser, source, or endpoint configuration changes were made in this final integration-evidence update.

## Next Step

- Proceed to local manual verification or separately authorized publication; frontend source work is complete and the coordinated backend/frontend contract matches.
# Refinement task: audit timeline grouping and reasons

- [x] **AUDIT-TIMELINE-02** — Group same-event audit entries within the same displayed minute, localize only known backend system reasons, and remove the visible Lima timezone suffix.
  - Route: delegated direct (bounded writer).
  - Acceptance: newest-first order, pagination, singleton presentation, native keyboard-accessible group disclosure with event count, per-event details when expanded, human reasons unchanged, and America/Lima formatting retained without a visible timezone suffix.
  - Checks: `npm run test:ssoma`; `npm run build`; `npx eslint src/modules/SSOMA/AuditTimeline.tsx src/modules/SSOMA/ssomaRules.ts`; `git diff --check HEAD~1..HEAD` after commit.
  - RED: `npm run test:ssoma` failed as expected: grouping helper absent and English fixed reason remained untranslated.
  - GREEN: `npm run test:ssoma` passed (33/33); `npx eslint src/modules/SSOMA/AuditTimeline.tsx src/modules/SSOMA/ssomaRules.ts` passed; `npm run build` passed (Vite emitted the existing large-chunk advisory); `git diff --check` passed before commit.
  - Runtime harness: N/A — this is a presentation-only React timeline and deterministic SSOMA contract tests cover its grouping/rendering contract.
  - Rollback boundary: revert the audit timeline grouping/localization refinement in the three task files.
  - Feature commit: `ba887ef1e1ef18ba3785ad21a857ce5e47d713ab` (`feat(ssoma): group audit events by minute`).
  - Follow-up regression: inherited keys (`constructor`, `toString`, `__proto__`) must remain human reasons; own-property-safe lookup now guards the exact dictionary.
  - Follow-up RED/GREEN: `npm run test:ssoma` failed before the fix (`constructor` sanitized to empty); after the fix it passed 33/33. `npx eslint src/modules/SSOMA/ssomaRules.ts` and `git diff --check` passed.
  - Correction commit: `4b8d0aa725677cb6e35e1d93db007733a183528b` (`fix(ssoma): preserve prototype-key audit reasons`). Independent targeted verification passed.
