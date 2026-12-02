# Project navigation shell

## Objective

Keep the project shell stable while navigating between its tabs, remove the project-level Finish action, and align the Return action with the system's secondary visual hierarchy.

## Problem

AccessProvider reloads permissions for every pathname change, so project tab navigation temporarily replaces the complete page with “Verificando permisos…”. The project header also exposes a Finish action the user no longer wants, while the shared Return button uses an overly prominent danger color.

## Scope

- Permission refresh behavior during admin navigation.
- Project header actions.
- Shared Return button visual treatment.
- Focused regression contract and affected checks.

## Constraints

- Work directly on the existing local `main` checkout.
- Do not create branches, worktrees, or clones.
- Do not push or deploy without explicit authorization.
- Preserve initial permission verification, explicit refreshes, focus refreshes, route access checks, and project tab behavior.

## Delivery

- Strategy: `exception-ok`, matching the user's direct-main/no-worktree constraint.
- Forecast: approximately 150 authored changed lines.
- Implementation route: direct root execution because the configured `odd-worker` model `gpt-6.1-luna` is unavailable; no substitute model is permitted.

## Tasks

- [x] **PNS-01 — Keep permission verification stable across admin tabs**
  - Verify permissions on entry to the admin area and on explicit refresh events, not on every admin pathname.
  - Acceptance: changing project tabs does not set the global access guard back to blocking loading state.
  - Evidence: `AccessProvider` now keys its effect to the admin-area boundary and explicit revision events; `npm run test:project-navigation-shell` passed (3/3).

- [x] **PNS-02 — Simplify project header actions**
  - Remove the Finish action and its unused validation/status workflow.
  - Restyle Return using the established neutral secondary palette.
  - Acceptance: project pages display only a neutral Return action in the header.
  - Evidence: `HeaderActions` now renders only `ReturnButton`; the shared button uses `#475569` with `#334155` on hover; the focused contract passed.

- [x] **PNS-03 — Validate and close**
  - Run the focused contract, related navigation tests, build, lint, and diff checks.
  - Evidence: `test:project-navigation-shell` 3/3, `test:animated-tabs` 3/3, `test:page-action-hierarchy` 4/4, build passed, lint passed with the existing 8 warnings and no errors, and `git diff --check` passed.

## Progress

- CodeGraph and source inspection confirmed the global loading flash was caused by AccessProvider depending on the complete pathname.
- A focused regression contract was observed failing before implementation and passing afterward.
- RDD outcome: `disabled/unmanaged`; no native review was started.
- Work-unit commit: `54b7c9a` (`fix(projects): stabilize project navigation shell`).
- Next step: keep the verified commits local until the user explicitly authorizes a push or deployment.
