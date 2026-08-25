// Faithful 3blue1brown / Manim palette and sizing constants.
//
// maloyan/manim-web already provides mathlib consts for GREEN (#83C167) and
// RED (#FC6255) — manim's GREEN_C / RED_C — so this file only pins the "blue-ish"
// family and derived sizes that are easy to get subtly wrong. Values are the manim
// palette constants, tuned for visual parity in this renderer.

export const PALETTE = {
  /** Manim BLUE_C — the interactive vector (dot / arrow / vector label). */
  vector: '#58C4DD',
  /** Manim BLUE_D — numberplane grid lines. */
  grid: '#29ABCA',
  /** Manim LIGHT_GREY — axes + tick marks. */
  axis: '#BBBBBB',
  /** Axis integer labels. */
  axisLabel: '#FFFFFF',
  /** Manim GREEN_C — the correct answer / feedback. */
  correct: '#83C167',
  /** Manim RED_C — a wrong answer. */
  wrong: '#FC6255',
} as const;

/** MathTex font sizes. maloyan default ≈48pt; the source scene scaled to 1.3×/1.8×
 * and these were tuned down for visual parity. */
export const FONT = {
  /** Axis integer labels (×1.3 source ≈ 62 → tuned 40). */
  axis: 40,
  /** The vector label (×1.8 source ≈ 86 → tuned 50). */
  vector: 50,
  /** Component-guide labels beside dashed answer guides. */
  component: 34,
} as const;

/** Arrow geometry. Note maloyan `tipWidth` is a HALF-width, so 0.175 == full 0.35. */
export const ARROW = {
  stroke: 5,
  tipLength: 0.35,
  tipWidth: 0.175,
} as const;

/** The faded 0.5 sub-grid. A 0.5 opacity reads slightly faint in maloyan, so these
 * are nudged a touch stronger. */
export const FADED_GRID = {
  opacity: 0.7,
  stroke: 0.75,
} as const;
