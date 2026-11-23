import { MathTex, NumberPlane, type NumberPlaneOptions } from 'manim-web';
import { theme } from './theme.js';

export interface PlaneConfig {
  /** Visible axis ranges with a unit-1 step, e.g. [-6, 6, 1]. */
  readonly xRange: readonly [number, number, number];
  readonly yRange: readonly [number, number, number];
  /** Axis lengths in world units; size each to overrun its visible edge so the axis
   * is clipped at the frame border rather than visibly ending mid-frame. */
  readonly xLength: number;
  readonly yLength: number;
  readonly includeTicks?: boolean;
}

/**
 * NumberPlane styled to the active theme (the default is the faithful 3b1b look):
 * themed grid lines, a faded 0.5 sub-grid, themed axes with optional tick marks, and
 * axes that overrun the visible frame.
 */
export const createNumberPlane = (cfg: PlaneConfig): NumberPlane => {
  const { palette, fadedGrid } = theme();
  const opts: NumberPlaneOptions = {
    xRange: [...cfg.xRange],
    yRange: [...cfg.yRange],
    xLength: cfg.xLength,
    yLength: cfg.yLength,
    backgroundLineStyle: { color: palette.grid, strokeWidth: 1, opacity: 1 },
    fadedLineRatio: 1,
    fadedLineStyle: {
      color: palette.grid,
      strokeWidth: fadedGrid.stroke,
      opacity: fadedGrid.opacity,
    },
    axisConfig: {
      color: palette.axis,
      includeTicks: cfg.includeTicks ?? true,
      tickSize: 0.12,
    },
  };
  return new NumberPlane(opts);
};

/** Build an integer sequence from start..end inclusive with the given step, never
 * including zero (the origin on a symmetric axis is not labelled). */
export const integerRange = (from: number, to: number, step = 1): number[] => {
  const out: number[] = [];
  for (let v = from; v <= to; v += step) {
    if (v === 0) continue;
    out.push(v);
  }
  return out;
};

/**
 * Place integer tick labels along the x- and y-axes (themed color and size), positioned
 * just off each axis. Labels are awaited (rendered) before being returned.
 */
export const createAxisLabels = async (
  plane: NumberPlane,
  xs: readonly number[],
  ys: readonly number[],
): Promise<MathTex[]> => {
  const { palette, font } = theme();
  const labels: MathTex[] = [];
  for (const x of xs) {
    labels.push(
      new MathTex({ latex: String(x), fontSize: font.axis, color: palette.axisLabel }).moveTo(
        plane.c2p(x, -0.3),
      ),
    );
  }
  for (const y of ys) {
    labels.push(
      new MathTex({ latex: String(y), fontSize: font.axis, color: palette.axisLabel }).moveTo(
        plane.c2p(-0.3, y),
      ),
    );
  }
  await Promise.all(labels.map((l) => l.waitForRender()));
  return labels;
};
