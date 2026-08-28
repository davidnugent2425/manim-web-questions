# ADR-0010: Configurable frame per spec, one global theme

## Status

Accepted.

## Context

The extracted layer still carried its birthplace's fixed assumptions: every scene
rendered a 700×440 canvas showing ±6 grid units over 13 world units, snapped drops to
hardcoded grids, clamped drags to a hardcoded ±6, and drew from constant 3b1b palette /
font / arrow objects. A reusable package needs those to be choices, while the flagship
consumer (community-3b1b-quizzes) must keep rendering pixel-identically with no spec
changes.

## Decision

Two different seams, deliberately different scopes:

- **Geometry is per-spec.** `frame.ts` owns a `FrameConfig` (canvas width/height,
  camera frame height, ±x grid range, x world length) and pure derived metrics
  (`frameMetrics`). Every scene-family spec takes an optional partial `frame`, plus
  `snapGrid` and the family's own travel bounds: `range` where drops clamp
  independently of the frame (drag-target, polygon), `dragLimit` where the two basis
  handles clamp per axis, and `dragForgiveness` where a grab has a forgiveness radius
  (drag-target). All default to today's values (`DEFAULT_FRAME`, 0.5/1-unit snapping,
  range = the frame's x range, frame-derived basis bounds, 0.5-unit forgiveness).
  Geometry varies question-by-question — one page legitimately mixes a wide plane and a
  square inset — so it belongs on the spec.
- **Styling is package-global.** `theme()` returns the active `Theme` (palette, font
  sizes, arrow and faded-grid styling); `setTheme(overrides)` replaces it, merging the
  overrides into `defaultTheme` (the faithful 3b1b look) rather than into the previous
  override, so overrides never accumulate invisibly. A theme is a site-wide identity —
  per-mount themes would push palette plumbing through every spec for a case (two
  simultaneously differently-themed hosts on one page) no consumer has. The former
  `PALETTE`/`FONT`/`ARROW`/`FADED_GRID` constants are gone; render paths read `theme()`
  at draw time, so an override applies to any scene mounted after it.

## Consequences

- Consumers on the old constants (`PALETTE`, `FONT`, `ARROW`) migrate to
  `defaultTheme.*` for read-only styling values, or `theme().*` to respect overrides —
  a mechanical rename done in the quiz repo's version-bump PR. The exported `RANGE`
  constant is gone too: the drag range is per-spec now, defaulting to the frame's
  x range.
- `setTheme` is module state: calling it mid-session restyles only scenes mounted
  afterwards. Hosts that mount and remount (like the e2e harness) reset with
  `setTheme({})` between mounts.
- The e2e suite pins the seams: custom-frame fixtures (a 440×440 ±4 drag-target with
  whole-unit snap, and a basis pair on the same frame with an explicit `dragLimit`)
  and a themed fixture (overridden vector/correct colors) run in the package's own
  browser suite, so a regression in either seam fails here rather than in a consumer.
