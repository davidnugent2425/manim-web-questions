// The visual theme every scene draws with. The default is the faithful 3Blue1Brown /
// Manim look; a host overrides it once at startup with `setTheme`.
//
// maloyan/manim-web already provides mathlib consts for GREEN (#83C167), RED
// (#FC6255), YELLOW (#FFFF00) and PURPLE (#9A72AC) — manim's GREEN_C / RED_C /
// YELLOW_C / PURPLE_C — so the default only pins the "blue-ish" family and derived
// sizes that are easy to get subtly wrong. Values are the manim palette constants,
// tuned for visual parity in this renderer.
import { PURPLE, YELLOW } from 'manim-web';

export interface Palette {
  /** The interactive vector (dot / arrow / vector label). Default manim BLUE_C. */
  readonly vector: string;
  /** Numberplane grid lines. Default manim BLUE_D. */
  readonly grid: string;
  /** Axes + tick marks. Default manim LIGHT_GREY. */
  readonly axis: string;
  /** The static reference grid a transformed grid moves away from. Default manim GREY. */
  readonly referenceGrid: string;
  /** Axis integer labels. */
  readonly axisLabel: string;
  /** The correct answer / feedback. Default manim GREEN_C. */
  readonly correct: string;
  /** A wrong answer. Default manim RED_C. */
  readonly wrong: string;
  /** An input vector (e.g. v̂ in vector addition). Default manim YELLOW_C. */
  readonly yellow: string;
  /** An input vector (e.g. ŵ in vector addition). Default manim PURPLE_C. */
  readonly purple: string;
}

/** MathTex font sizes. maloyan default ≈48pt; the source scene scaled to 1.3×/1.8×
 * and the defaults were tuned down for visual parity. */
export interface FontSizes {
  /** Axis integer labels (×1.3 source ≈ 62 → tuned 40). */
  readonly axis: number;
  /** The vector label (×1.8 source ≈ 86 → tuned 50). */
  readonly vector: number;
  /** Component-guide labels beside dashed answer guides. */
  readonly component: number;
}

/** Arrow geometry. Note maloyan `tipWidth` is a HALF-width, so 0.175 == full 0.35. */
export interface ArrowStyle {
  readonly stroke: number;
  readonly tipLength: number;
  readonly tipWidth: number;
}

/** The faded 0.5 sub-grid. A 0.5 opacity reads slightly faint in maloyan, so the
 * defaults are nudged a touch stronger. */
export interface FadedGridStyle {
  readonly opacity: number;
  readonly stroke: number;
}

export interface Theme {
  readonly palette: Palette;
  readonly font: FontSizes;
  readonly arrow: ArrowStyle;
  readonly fadedGrid: FadedGridStyle;
}

/** Per-section partial: override only the keys a host cares about. */
export interface ThemeOverrides {
  readonly palette?: Partial<Palette>;
  readonly font?: Partial<FontSizes>;
  readonly arrow?: Partial<ArrowStyle>;
  readonly fadedGrid?: Partial<FadedGridStyle>;
}

/** The faithful 3Blue1Brown / Manim look. */
export const defaultTheme: Theme = {
  palette: {
    vector: '#58C4DD',
    grid: '#29ABCA',
    axis: '#BBBBBB',
    referenceGrid: '#888888',
    axisLabel: '#FFFFFF',
    correct: '#83C167',
    wrong: '#FC6255',
    yellow: YELLOW,
    purple: PURPLE,
  },
  font: {
    axis: 40,
    vector: 50,
    component: 34,
  },
  arrow: {
    stroke: 5,
    tipLength: 0.35,
    tipWidth: 0.175,
  },
  fadedGrid: {
    opacity: 0.7,
    stroke: 0.75,
  },
} as const;

let active: Theme = defaultTheme;

/** The active theme. Scenes read it at draw time, so set the theme before mounting. */
export const theme = (): Theme => active;

/** Apply `overrides` over the default theme (not over a previous override). */
export const setTheme = (overrides: ThemeOverrides): void => {
  active = {
    palette: { ...defaultTheme.palette, ...overrides.palette },
    font: { ...defaultTheme.font, ...overrides.font },
    arrow: { ...defaultTheme.arrow, ...overrides.arrow },
    fadedGrid: { ...defaultTheme.fadedGrid, ...overrides.fadedGrid },
  };
};

/** Legacy reference labels were scaled 2:1.5; these values rebase that ratio on
 * `font.vector`. */
export const LEGACY_LABEL_SCALE = {
  basis: 1,
  vector: 1.5 / 2,
} as const;
