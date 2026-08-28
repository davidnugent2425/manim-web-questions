// Pure geometry for the framed scene every question canvas opens with: a fixed-size
// canvas pinned to a camera frame, showing a plane whose x-axis fixes the shared
// world-units-per-grid-unit scale (so a grid cell is a square).

export interface FrameConfig {
  /** Canvas size in px. */
  readonly width: number;
  readonly height: number;
  /** Camera frame height in world units; width follows the canvas aspect. */
  readonly frameHeight: number;
  /** Grid units either side of the origin along x. */
  readonly xRange: number;
  /** World units the full ±xRange spans. */
  readonly xLength: number;
}

/** The stock quiz-canvas frame: 700x440 px, an 8-unit camera frame, ±6 over 13. */
export const DEFAULT_FRAME: FrameConfig = {
  width: 700,
  height: 440,
  frameHeight: 8,
  xRange: 6,
  xLength: 13,
};

/** Fill a spec's partial frame with the stock defaults. */
export const resolveFrame = (frame?: Partial<FrameConfig>): FrameConfig => ({
  ...DEFAULT_FRAME,
  ...frame,
});

export interface FrameMetrics {
  /** Camera frame width in world units (frameHeight × canvas aspect). */
  readonly frameWidth: number;
  /** World units per grid unit. */
  readonly unit: number;
  /** Grid rows either side of the origin: enough that the plane still overruns the
   * camera frame vertically at the shared unit. */
  readonly yRange: number;
  /** Grid rows the camera frame shows vertically, to one decimal: enough for a
   * uniformly-scaled plane to cover the frame, and round-ish so its unit ticks stay
   * on screen. */
  readonly plotYRange: number;
  /** Rows the frame shows whole, so no axis label is drawn off-canvas. */
  readonly yLabelRange: number;
  /** Columns the frame shows whole. */
  readonly xLabelRange: number;
}

export const frameMetrics = (cfg: FrameConfig): FrameMetrics => {
  const frameWidth = cfg.frameHeight * (cfg.width / cfg.height);
  const unit = cfg.xLength / (2 * cfg.xRange);
  return {
    frameWidth,
    unit,
    yRange: Math.ceil(cfg.frameHeight / 2 / unit),
    plotYRange: Math.round((cfg.frameHeight / 2 / unit) * 10) / 10,
    yLabelRange: Math.floor(cfg.frameHeight / 2 / unit),
    xLabelRange: Math.floor(frameWidth / 2 / unit),
  };
};
