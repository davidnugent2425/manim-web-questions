# Agent working conventions

## Commands & feedback

- `pnpm install` — install dependencies (pnpm; supply-chain age gate is active)
- `pnpm dev` — dev server on http://localhost:8080
- `pnpm build` — typecheck (`vue-tsc -b`) then production build
- `pnpm test` — unit tests (Vitest)
- `pnpm test:e2e` — Playwright browser tests (requires installed Chromium)
- `pnpm typecheck` / `pnpm lint` / `pnpm format`

## Development flow (tests-first)

- Build features **test-first, one vertical slice at a time**: agree the seam, write
  the failing test for that seam, run it to confirm it fails (RED), then write the
  minimum implementation to make it green (GREEN). Repeat for the next slice.
  Never write the whole batch of tests first, then the whole batch of implementation.
- **Agree seams before writing tests**; tests live only at agreed seams. Pure-logic
  seams (`src/lib/`) get Vitest unit tests; rendered/interactive seams (plane, math
  text, grab, arrow, the question scene, the shell) are covered by Playwright e2e, not
  unit mocks.
- Unit-test expectations must be **independent** (known-good literals), never recomputed
  the same way the code computes them.
- Refactoring and code style are handled in review, not during the red→green loop.

## Vocabulary

`CONTEXT.md` holds the shared domain vocabulary; read it before working here and use
its terms.

## Docs layout

Committed & durable: `README.md`, `CONTEXT.md`, `docs/adr/`.
Transient planning artifacts (specs, tickets, handoffs, research notes) live under
`.scratch/` — gitignored and local-only, never committed.

## Source hygiene

Commit code and durable docs only. Source code carries no comments referencing
planning artifacts (spec files, ticket numbers, "per the plan"). Public-facing docs
describe adding new questions only.
