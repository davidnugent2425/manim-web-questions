// Pure grid-snapping math for draggable answers (free-drag → snap-on-release).
// No scene/canvas dependencies — the plane glue lives in the question scene.

export interface SnapSpec {
  /** Snap step in grid units (e.g. 0.5). */
  readonly grid: number;
  /** Clamp coordinates to ±range (the draggable's travel bounds). */
  readonly range: number;
}

/** Clamp v into [min, max]. */
export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

/** Round a free coordinate to the nearest `grid` step, clamped to ±`range`. */
export const snapCoord = (v: number, spec: SnapSpec): number =>
  clamp(Math.round(v / spec.grid) * spec.grid, -spec.range, spec.range);

/** Distance from `v` to its nearest grid line (positive ≥ 0). */
export const gridError = (v: number, grid: number): number =>
  Math.abs(v - Math.round(v / grid) * grid);

/** Snap both x and y in one call. */
export const snapPoint = (x: number, y: number, spec: SnapSpec): [number, number] => [
  snapCoord(x, spec),
  snapCoord(y, spec),
];
