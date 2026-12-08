# Project Instructions

## Operating Model

- Treat this file as the always-on contract for the repository.
- Before changing code, read the matching files under `docs/codex/`, then the closest local `AGENTS.md`,
  and then the relevant skill under `.agents/skills/` when the task follows a repeatable workflow.
- At the start of a new session, briefly state the context files read, the constraints that matter, and the
  validation commands planned before editing.
- Work from the closest package directory when possible so package-local instructions become active.

## Critical Invariants

- Keep solutions explicit, readable, local, and proportionate to the problem.
- Preserve consumer-facing behavior and public exports unless the task explicitly allows a breaking change.
- Keep the published vanilla package independently usable; the private root only orchestrates workspace tooling.
- Never introduce runtime dependencies into `@atlanticrev/atl-ui-vanilla`.
- Keep errors explicit and never continue from corrupted or unknown state.
- Never log or commit secrets, credentials, tokens, cookies, or sensitive personal data.
- Keep diffs focused and avoid speculative abstractions, unrelated rewrites, or duplicate implementations.
- Add dependencies only when the platform, current tooling, and existing project code are insufficient.

## Context Routing

- Read `docs/codex/engineering-rules.md` for shared engineering rules and completion criteria.
- Read `docs/codex/frontend-architecture.md` for custom elements, forms, styles, public package contracts,
  accessibility, and frontend testing.
- For work under `packages/atl-ui-vanilla/`, also read its local `AGENTS.md` and the relevant package docs.
- Use `.agents/skills/implement-frontend-feature` for component, form, styling, or package API work.
- Use `.agents/skills/write-regression-tests` when adding or tightening regression coverage.
- Use `.agents/skills/architecture-check` when reviewing a design, refactor, or cross-package boundary.

## Repository Topology

- The private root workspace owns shared tooling, CI, and release commands; it has no public package exports.
- `packages/atl-ui-vanilla/` is the published zero-runtime-dependency Web Components package.
- Package `src/components/`, `src/controllers/`, `src/core/`, and `src/icons/` own the runtime implementation.
- Package `src/styles/core.scss`, `theme.scss`, and `default.scss` are the three CSS entrypoints.
- Package `src/index.ts`, component barrels, and `package.json#exports` define public API boundaries.
- Package demos, catalog stories, and tests are verification surfaces, never production dependencies.

## Definition Of Done

A change is complete only when:

- requested behavior works end to end in every package intentionally affected
- public exports, styling entrypoints, and backward compatibility were considered
- accessibility, keyboard behavior, focus behavior, and relevant UI states were checked
- important happy paths, edge cases, and failure paths have meaningful verification
- documentation, stories, examples, or package exports were updated when the public contract changed
- generated build output is not committed unless the repository explicitly tracks it

Do not treat a diff as complete only because it compiles.

## Validation

- Package baseline: `npm run verify:vanilla` (lint, formatting, types, unit/browser tests, and build).
- Run `npm run verify:vanilla:consumer` for public exports, dependencies, packaging, or build changes.
- Run `npm run test:browser --workspace @atlanticrev/atl-ui-vanilla` for interaction, accessibility,
  layout, focus, dismissal, or visual changes.
- Run `npm run build-storybook` for catalog or deployment changes; it builds the existing Vite demo/catalog.
- If a required validation is unavailable, blocked, or intentionally skipped, report it explicitly.
- Prefer focused regression coverage for fixes and observable behavior changes.
