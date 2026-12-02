# Project summary redesign

## Objective

Rebalance the project Summary into a compact responsive three-column dashboard and replace its currency select with an accessible PEN/USD sliding toggle without changing financial rules.

## Scope

- Three-column Summary layout with stacked information/records and timeline/progress cards.
- Compact project information, record links, economic hierarchy, timeline states, and empty progress action.
- Reusable accessible \`CurrencyToggle\` for PEN/USD.
- Project status badge beside the project title.
- Summary-specific loading layout and focused regression coverage.

## Constraints

- Work directly on the existing local \`main\` checkout.
- Do not create branches, worktrees, clones, pushes, deployments, or production changes.
- Preserve the unrelated local edits in \`PurchaseOrders.tsx\`, \`NavbarItemProject.tsx\`, and \`UnitValuesModal.tsx\`.
- Preserve permissions, routes, formulas, source currencies, and the existing no-conversion behavior.
- Do not add dependencies.

## Delivery

- Strategy: \`exception-ok\`, matching the explicit direct-main constraint.
- Forecast: approximately 550 authored changed lines.
- Route: direct root execution because runtime instructions prohibit spawning subagents unless the user explicitly requests delegation.

## Tasks

- [x] **PSR-01 — Capture layout and toggle contracts**
  - Add focused failing contracts for the three-column layout, accessible switch, status placement, record navigation, time states, and compact empty progress.
  - Evidence: observed RED with 5/5 focused contracts failing before implementation; the final focused run passes 5/5.

- [x] **PSR-02 — Build the reusable currency toggle**
  - Implement a single pill control with two visible options, sliding active segment, keyboard support, focus visibility, and reduced-motion-safe transitions.
  - Acceptance: only \`PEN\` and \`USD\` are selectable; no conversion is introduced.
  - Evidence: `CurrencyToggle.tsx` exposes only PEN/USD, uses radio semantics, arrow/Home/End keyboard handling, visible focus, and reduced-motion-safe movement. Browser validation confirmed click and ArrowLeft switching.

- [x] **PSR-03 — Recompose information, records, and project header**
  - Compact project information, make allowed counters navigable, and display the global status badge beside the project name.
  - Evidence: desktop browser validation confirmed three balanced columns, the global status beside the project name, compact information, and five permission-filtered counter links.

- [x] **PSR-04 — Redesign economic hierarchy**
  - Align section totals/details, use tabular numbers, neutral zero values, and a distinct net utility result.
  - Evidence: income, expense, and net utility sections use shared `es-PE` formatting, right-aligned tabular values, neutral zero amounts, and the existing original-currency totals.

- [x] **PSR-05 — Compact timeline and activity progress**
  - Clarify not-started/in-progress/overdue temporal states and add a permission-respecting Gantt action to the empty task state.
  - Evidence: timeline distinguishes future, active, and elapsed periods without changing administrative state; empty activity state is compact and links to Gantt under the existing `progress.view` guard.

- [x] **PSR-06 — Validate and close**
  - Run focused contracts, related navigation/loading tests, targeted lint, production build, and diff checks.
  - Evidence: focused tests 5/5, project navigation 3/3, project loading 5/5, status badges 9/9, targeted ESLint PASS, `git diff --check` PASS, and production build PASS. Vite retained its pre-existing large-chunk warning.

## Progress

- Existing financial behavior selects totals by original currency and performs no exchange-rate conversion; this behavior will be preserved.
- Current Summary uses four equal desktop columns, which stretches independent cards and leaves uneven empty space.
- The existing currency select supports EUR, but this requested Summary control explicitly exposes only PEN and USD; other modules remain unchanged.
- Browser validation on project 20 confirmed PEN/USD values, keyboard selection, compact empty progress, record navigation, and future timeline messaging.
- Responsive behavior is encoded as one column by default, two at `lg`, and three at `xl`; no horizontal overflow container was introduced.
- Work-unit commit: `0389356` (`feat(projects): redesign project summary dashboard`).
- Review status: receipt-driven development is disabled/unmanaged; ordinary local verification applies.
- Next step: keep delivery local until the user explicitly requests a push.
