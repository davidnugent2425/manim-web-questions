# Agent working conventions

## Commands & feedback

- `pnpm install` — install dependencies (pnpm; supply-chain age gate is active)
- `pnpm build` — library build (`dist/index.js` + `dist/types/`)
- `pnpm test:types` — typechecks a NodeNext consumer against the built `dist/types/`
  (run after `pnpm build`)
- `pnpm dev` — e2e harness dev server on http://localhost:8080
- `pnpm test` — unit tests (Vitest)
- `pnpm test:e2e` — Playwright browser tests against the harness (requires installed
  Chromium: `pnpm exec playwright install chromium`)
- `pnpm typecheck` / `pnpm lint` / `pnpm format` / `pnpm format:check`
- `pnpm audit --audit-level high` — fails on high or critical advisories, except those
  listed in `auditConfig.ignoreGhsas` in `pnpm-workspace.yaml`
- `npm pack --dry-run` — inspect the publishable tarball

CI runs typecheck, lint, `format:check`, unit tests, build, the NodeNext consumer
typecheck, the browser e2e suite, and the pack dry-run on every push. The daily workflow
(`daily.yml`) runs `pnpm audit` and opens or comments on the open `dependency-alert` issue
when it finds a high or critical advisory; its job has 5 minutes.

## Development flow (tests-first)

- Build features **test-first, one vertical slice at a time**: agree the seam, write
  the failing test for that seam, run it to confirm it fails (RED), then write the
  minimum implementation to make it green (GREEN). Repeat for the next slice.
  Never write the whole batch of tests first, then the whole batch of implementation.
- **Agree seams before writing tests**; tests live only at agreed seams. Pure-logic
  seams (`src/`) get Vitest unit tests under `tests/`; rendered/interactive seams
  (plane, math text, grab, arrow, the scene families) are covered by the Playwright
  suite under `e2e/` — specs drive package-owned fixture scenes through the
  `e2e/harness/` page — not unit mocks.
- Unit-test expectations must be **independent** (known-good literals), never recomputed
  the same way the code computes them.
- Refactoring and code style are handled in review, not during the red→green loop.

## Review flow

Once a change is green (typecheck, lint, unit, build) and before it is submitted for
review, self-review it along two axes: **Standards** (does it follow this repo's
documented conventions?) and **Spec** (does it do what was actually asked?), each in its
own sub-agent so neither pollutes the other's context, reported separately. Matt Pocock's
[`code-review` skill](https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md)
is a good implementation of this.

The default here is to **apply** what such a review finds, optional suggestions included;
a finding is only escalated (a decision that is the maintainer's) or declined (it is wrong
on the facts, or a documented standard overrides it), never dropped to keep the diff small.

The skill itself is not committed: skill locations are agent-specific
(`.claude/skills/`, `.cline/skills/`, `.agents/skills/`, and so on), so it belongs in each
contributor's own agent environment rather than in this repo's source control.

## Vocabulary

`CONTEXT.md` holds the shared domain vocabulary; read it before working here and use
its terms.

## Publishing

Publishing is maintainer-only and goes through the `Publish` workflow and the
maintainer's approvals (see `RELEASING.md`). Only that workflow stages versions: never
run `npm publish` or `npm stage publish` locally or from any other automation. All publishes go to the
user-scoped `@davidnugent2425/manim-web-questions`; the unscoped name stays unclaimed.

## Docs layout

Committed & durable: `README.md`, subdirectory READMEs (`src/README.md`, `e2e/README.md`),
`CONTEXT.md`, `RELEASING.md`, `docs/adr/`, and the README's example images under
`docs/images/`. The top-level README stays high level: detail belongs in the subdirectory
READMEs.
Transient planning artifacts (specs, tickets, handoffs, research notes) live under
`.scratch/` — gitignored and local-only, never committed.

## Source hygiene

Commit code and durable docs only. Source code carries no comments referencing
planning artifacts (spec files, ticket numbers, "per the plan").
