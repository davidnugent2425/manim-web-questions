# Browser tests

Rendered and interactive behavior (the plane, math text, grab, arrows, the scene families)
is proven in a real browser rather than with unit mocks. Pure logic lives in `../tests/`.

## Layout

- `harness/` is a plain HTML page with a fixture picker, a scene host, Check and Reset
  buttons, and a verdict line. It is also the minimal reference host, since it exercises the
  whole public contract (`QuestionMount`, `SceneApi`, `SceneState`) and nothing else.
- `harness/fixtures.ts` defines one package-owned scene per family, plus grading, constraint,
  frame and theme variants.
- The specs drive those fixtures through the harness controls and the dev-only
  `window.__test` probes, which expose grid-to-screen mapping and position and color
  read-back so a drag can be issued in grid units.
- `helpers.ts` is the typed bridge to those probes. Callbacks handed to `page.evaluate` run
  in the browser, so each one inlines its own `window.__test` access.

## Run it

```bash
pnpm exec playwright install chromium   # once
pnpm test:e2e
pnpm dev                                # the same harness, for poking by hand
```

New scene-family behavior gets a fixture and a spec here. Consumer repos keep their own
browser tests for content and host integration.
